import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EVENTS, PlanCreatedEvent, SubscriptionCanceledEvent, SubscriptionCreatedEvent, SubscriptionExpiredEvent, WebhookReceivedEvent } from './events.types';

@Injectable()
export class EventsListeners {
  private readonly logger = new Logger(EventsListeners.name);

  @OnEvent(EVENTS.PLAN_CREATED)
  onPlanCreated(evt: PlanCreatedEvent) {
    this.logger.log(`Plan created: ${evt.planId}`);
  }

  @OnEvent(EVENTS.SUBSCRIPTION_CREATED)
  onSubCreated(evt: SubscriptionCreatedEvent) {
    this.logger.log(`Subscription created: ${evt.subscriptionId}`);
  }

  @OnEvent(EVENTS.SUBSCRIPTION_CANCELED)
  onSubCanceled(evt: SubscriptionCanceledEvent) {
    this.logger.warn(`Subscription canceled: ${evt.subscriptionId} (${evt.reason ?? 'no reason'})`);
  }

  @OnEvent(EVENTS.SUBSCRIPTION_EXPIRED)
  onSubExpired(evt: SubscriptionExpiredEvent) {
    this.logger.warn(`Subscription expired: ${evt.subscriptionId}`);
  }

  @OnEvent(EVENTS.WEBHOOK_RECEIVED)
  onWebhook(evt: WebhookReceivedEvent) {
    this.logger.debug(`Webhook received: ${evt.type}`);
  }
}
