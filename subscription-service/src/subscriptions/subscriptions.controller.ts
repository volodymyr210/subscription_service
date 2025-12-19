import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CreateSubscriptionDto } from './dto';
import { SubscriptionsService } from './subscriptions.service';

@Controller('/api/subscriptions')
export class SubscriptionsController {
  constructor(private readonly subs: SubscriptionsService) {}

  @Get()
  list() {
    return this.subs.list();
  }

  @Post()
  create(@Body() dto: CreateSubscriptionDto) {
    return this.subs.create(dto);
  }

  @Post(':id/cancel')
  cancel(@Param('id') id: string) {
    return this.subs.cancel(id);
  }
}
