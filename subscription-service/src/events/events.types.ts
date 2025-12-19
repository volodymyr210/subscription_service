export const EVENTS = {
  PLAN_CREATED: 'plan.created',
  SUBSCRIPTION_CREATED: 'subscription.created',
  SUBSCRIPTION_CANCELED: 'subscription.canceled',
  SUBSCRIPTION_EXPIRED: 'subscription.expired',
  WEBHOOK_RECEIVED: 'webhook.received',
} as const;

export type EventName = (typeof EVENTS)[keyof typeof EVENTS];

export type PlanCreatedEvent = { planId: string };
export type SubscriptionCreatedEvent = { subscriptionId: string };
export type SubscriptionCanceledEvent = { subscriptionId: string; reason?: string };
export type SubscriptionExpiredEvent = { subscriptionId: string };
export type WebhookReceivedEvent = { type: string; payload: unknown };
