import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { form, FormField } from '@angular/forms/signals';

import { FlightStore } from '../data/flight-store';
import { FlightCard } from '../ui/flight-card/flight-card';
import { HotelCard } from '../ui/hotel-card';
import { TravelPlannerStore } from './travel-planner-store';
import { travelRequestSchema } from './travel-request-schema';
import { TravelWorkflowProgress } from './travel-workflow-progress/travel-workflow-progress';

const durationOptions = [
  { value: '1', label: '1 day' },
  { value: '2', label: '2 days' },
  { value: '3', label: '3 days' },
];

@Component({
  selector: 'app-travel-planner-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormField, FlightCard, HotelCard, TravelWorkflowProgress],
  templateUrl: './travel-planner-page.html',
  styleUrl: './travel-planner-page.css',
})
export class TravelPlannerPage {
  private readonly store = inject(TravelPlannerStore);
  private readonly flightStore = inject(FlightStore);

  protected readonly durations = durationOptions;
  protected readonly requestForm = form(
    this.store.request,
    travelRequestSchema,
  );

  protected readonly plan = this.store.plan;
  protected readonly hasPlan = this.store.hasPlan;
  protected readonly messages = this.store.messages;
  protected readonly isRunning = this.store.isRunning;
  protected readonly basket = this.flightStore.basket;

  protected readonly canSubmit = computed(
    () => !this.requestForm().invalid() && !this.isRunning(),
  );

  protected submit(): void {
    void this.store.submit();
  }

  protected stop(): void {
    this.store.stop();
  }

  protected updateBasket(flightId: number, selected: boolean): void {
    this.flightStore.updateBasket(flightId, selected);
  }
}
