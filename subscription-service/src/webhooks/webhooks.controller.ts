import { Body, Controller, Post } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { EVENTS } from '../events/events.types';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';

type StripeLikeWebhook = {
  type: 'invoice.paid' | 'customer.subscription.deleted';
  data: {
    subscriptionId: string;
  };
};

@Controller('/api/webhooks')
export class WebhooksController {
  constructor(
    private readonly subs: SubscriptionsService,
    private readonly events: EventEmitter2,
  ) {}

  @Post('/stripe')
  async stripe(@Body() body: StripeLikeWebhook) {
    this.events.emit(EVENTS.WEBHOOK_RECEIVED, { type: body?.type, payload: body });

    if (!body?.type || !body?.data?.subscriptionId) {
      return { ok: false, error: 'Invalid payload' };
    }

    if (body.type === 'invoice.paid') {
      const updated = await this.subs.invoicePaid(body.data.subscriptionId);
      return { ok: true, subscription: updated };
    }

    if (body.type === 'customer.subscription.deleted') {
      const updated = await this.subs.cancel(body.data.subscriptionId, 'stripe_webhook_deleted');
      return { ok: true, subscription: updated };
    }

    return { ok: false, error: 'Unsupported event type' };
  }
}
