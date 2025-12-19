import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { SubscriptionsService } from './subscriptions.service';

@Injectable()
export class SubscriptionExpirationJob {
  private readonly logger = new Logger(SubscriptionExpirationJob.name);

  constructor(private readonly subs: SubscriptionsService) {}

  // every minute
  @Cron(CronExpression.EVERY_MINUTE)
  async handleCron() {
    const res = await this.subs.checkAndExpire();
    if (res.expired > 0) {
      this.logger.warn(`Expired subscriptions: ${res.expired} (checked: ${res.checked})`);
    } else {
      this.logger.debug(`Expiration check ok (checked: ${res.checked})`);
    }
  }
}
