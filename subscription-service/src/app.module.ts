import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

import { PlansModule } from './plans/plans.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { WebhooksModule } from './webhooks/webhooks.module';
import { EventsModule } from './events/events.module';
import { Plan } from './plans/plan.entity';
import { Subscription } from './subscriptions/subscription.entity';

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'public'),
      exclude: ['/api*'],
    }),
    ScheduleModule.forRoot(),
    EventEmitterModule.forRoot(),
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: join(process.cwd(), 'data.db'),
      entities: [Plan, Subscription],
      synchronize: true, // for labs/demo (use migrations in production)
      logging: false,
    }),
    EventsModule,
    PlansModule,
    SubscriptionsModule,
    WebhooksModule,
  ],
})
export class AppModule {}
