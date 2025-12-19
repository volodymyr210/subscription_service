import { Module } from '@nestjs/common';
import { EventsListeners } from './events.listeners';

@Module({
  providers: [EventsListeners],
})
export class EventsModule {}
