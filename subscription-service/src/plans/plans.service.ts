import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';

import { Plan } from './plan.entity';
import { CreatePlanDto } from './dto';
import { EVENTS } from '../events/events.types';

@Injectable()
export class PlansService {
  constructor(
    @InjectRepository(Plan) private readonly repo: Repository<Plan>,
    private readonly events: EventEmitter2,
  ) {}

  async list(): Promise<Plan[]> {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async get(id: string): Promise<Plan> {
    const plan = await this.repo.findOne({ where: { id } });
    if (!plan) throw new NotFoundException('Plan not found');
    return plan;
  }

  async create(dto: CreatePlanDto): Promise<Plan> {
    if (!dto.name?.trim()) throw new BadRequestException('name is required');
    if (!Number.isFinite(dto.priceCents) || dto.priceCents < 0) throw new BadRequestException('priceCents must be >= 0');
    if (!dto.currency?.trim()) throw new BadRequestException('currency is required');
    if (!['day', 'month', 'year'].includes(dto.period)) throw new BadRequestException('period must be day|month|year');

    const plan = this.repo.create({
      name: dto.name.trim(),
      priceCents: Math.trunc(dto.priceCents),
      currency: dto.currency.trim().toUpperCase(),
      period: dto.period,
      trialDays: Math.max(0, Math.trunc(dto.trialDays ?? 0)),
    });

    const saved = await this.repo.save(plan);
    this.events.emit(EVENTS.PLAN_CREATED, { planId: saved.id });
    return saved;
  }

  async remove(id: string): Promise<{ ok: true }> {
    const plan = await this.get(id);
    await this.repo.remove(plan);
    return { ok: true };
  }
}
