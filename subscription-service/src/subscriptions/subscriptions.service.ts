import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';

import { Subscription, SubscriptionStatus } from './subscription.entity';
import { CreateSubscriptionDto } from './dto';
import { PlansService } from '../plans/plans.service';
import { EVENTS } from '../events/events.types';

function addDays(d: Date, days: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x;
}
function addMonths(d: Date, months: number) {
  const x = new Date(d);
  x.setMonth(x.getMonth() + months);
  return x;
}
function addYears(d: Date, years: number) {
  const x = new Date(d);
  x.setFullYear(x.getFullYear() + years);
  return x;
}

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(Subscription) private readonly repo: Repository<Subscription>,
    private readonly plans: PlansService,
    private readonly events: EventEmitter2,
  ) {}

  async list(): Promise<Subscription[]> {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async get(id: string): Promise<Subscription> {
    const s = await this.repo.findOne({ where: { id } });
    if (!s) throw new NotFoundException('Subscription not found');
    return s;
  }

  private calcNextPeriodEnd(now: Date, period: 'day'|'month'|'year'): Date {
    if (period === 'day') return addDays(now, 1);
    if (period === 'month') return addMonths(now, 1);
    return addYears(now, 1);
  }

  async create(dto: CreateSubscriptionDto): Promise<Subscription> {
    if (!dto.userId?.trim()) throw new BadRequestException('userId is required');
    if (!dto.planId?.trim()) throw new BadRequestException('planId is required');

    const plan = await this.plans.get(dto.planId);
    const now = new Date();

    const hasTrial = (plan.trialDays ?? 0) > 0;
    const trialEndsAt = hasTrial ? addDays(now, plan.trialDays) : null;

    // period ends at: if trial exists, we set period end to trial end (then webhook invoice.paid extends it)
    const currentPeriodEndsAt = hasTrial ? trialEndsAt! : this.calcNextPeriodEnd(now, plan.period);

    const status: SubscriptionStatus = hasTrial ? 'trialing' : 'active';

    const sub = this.repo.create({
      userId: dto.userId.trim(),
      planId: plan.id,
      status,
      trialEndsAt,
      currentPeriodEndsAt,
      canceledAt: null,
    });

    const saved = await this.repo.save(sub);
    this.events.emit(EVENTS.SUBSCRIPTION_CREATED, { subscriptionId: saved.id });
    return saved;
  }

  async cancel(id: string, reason = 'user_requested'): Promise<Subscription> {
    const sub = await this.get(id);
    if (sub.status === 'canceled') return sub;

    sub.status = 'canceled';
    sub.canceledAt = new Date();
    const saved = await this.repo.save(sub);
    this.events.emit(EVENTS.SUBSCRIPTION_CANCELED, { subscriptionId: saved.id, reason });
    return saved;
  }

  async markExpired(id: string): Promise<Subscription> {
    const sub = await this.get(id);
    if (sub.status === 'expired' || sub.status === 'canceled') return sub;
    sub.status = 'expired';
    const saved = await this.repo.save(sub);
    this.events.emit(EVENTS.SUBSCRIPTION_EXPIRED, { subscriptionId: saved.id });
    return saved;
  }

  /**
   * Stripe-like behavior simulation:
   * - invoice.paid: extend current period end by plan period, set active (if not canceled/expired)
   */
  async invoicePaid(subscriptionId: string): Promise<Subscription> {
    const sub = await this.get(subscriptionId);
    if (sub.status === 'canceled' || sub.status === 'expired') return sub;

    const plan = await this.plans.get(sub.planId);
    const now = new Date();

    // If still trialing and trial already ended, activate + extend.
    // If trialing and not ended, keep trial; but invoice.paid usually activates.
    const base = sub.currentPeriodEndsAt > now ? sub.currentPeriodEndsAt : now;
    const nextEnd = this.calcNextPeriodEnd(base, plan.period);

    sub.status = 'active';
    sub.trialEndsAt = null;
    sub.currentPeriodEndsAt = nextEnd;

    return this.repo.save(sub);
  }

  async checkAndExpire(): Promise<{ checked: number; expired: number }> {
    const now = new Date();
    const subs = await this.repo.find();
    let expired = 0;

    for (const s of subs) {
      if (s.status === 'canceled' || s.status === 'expired') continue;
      if (s.currentPeriodEndsAt <= now) {
        await this.markExpired(s.id);
        expired += 1;
      }
    }

    return { checked: subs.length, expired };
  }
}
