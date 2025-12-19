import { BillingPeriod } from './plan.entity';

export class CreatePlanDto {
  name!: string;
  priceCents!: number;
  currency!: string;
  period!: BillingPeriod; // day | month | year
  trialDays?: number;
}
