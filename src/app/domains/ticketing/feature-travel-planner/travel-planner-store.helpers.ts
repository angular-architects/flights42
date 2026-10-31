import { type Message } from '@copilotkit/angular';
import { addDays, format } from 'date-fns';
import { z } from 'zod';

import { sortHotelsByRoute } from './sort-hotels-by-route';
import { type TravelPlan } from './travel-plan-model';
import { type TravelRequest } from './travel-request-model';
import { selectBackgroundTask } from './travel-workflow-progress/travel-workflow-progress.helpers';

const DAYS_UNTIL_DEPARTURE = 10;
const DATE_FORMAT = 'yyyy-MM-dd';

const generatedPlanSchema = z.object({
  result: z.object({
    summary: z.string(),
    flights: z.array(
      z.object({
        id: z.number(),
        from: z.string(),
        to: z.string(),
        date: z.string(),
        delay: z.number(),
      }),
    ),
    hotels: z.array(
      z.object({
        id: z.string(),
        name: z.string(),
        stars: z.number(),
        imageUrl: z.string(),
        city: z.string(),
      }),
    ),
  }),
});

export function buildPlannerPrompt(request: TravelRequest): string {
  const days = Number(request.duration);
  const nights = days - 1;
  const today = new Date();
  const outbound = addDays(today, DAYS_UNTIL_DEPARTURE);
  const outboundDate = format(outbound, DATE_FORMAT);
  const inbound = addDays(outbound, nights);
  const inboundDate = format(inbound, DATE_FORMAT);
  const dayUnit = days === 1 ? 'day' : 'days';
  const nightUnit = nights === 1 ? 'night' : 'nights';

  const prompt = `
    Please plan a package tour from ${request.from} to ${request.to}.
    The outbound flight is on ${outboundDate} and the final return flight is on
    ${inboundDate} (${days} ${dayUnit}, ${nights} ${nightUnit}).
  `.trim();

  const preferences = request.preferences.trim();
  if (!preferences) {
    return prompt;
  }
  return `${prompt}
    Traveler preferences: ${preferences}.`;
}

export function buildRefinementPreamble(
  preferences: string,
): string | undefined {
  const trimmed = preferences.trim();
  if (!trimmed) {
    return undefined;
  }
  return `
    For context, the traveler's original preferences for this trip are:
    "${trimmed}". Keep honoring them while refining the plan unless I
    explicitly ask to change them.
  `.trim();
}

export function readGeneratedPlan(
  messages: readonly Message[],
): TravelPlan | undefined {
  const task = selectBackgroundTask(messages);
  if (task?.status !== 'completed') {
    return undefined;
  }
  const plan = generatedPlanSchema.safeParse(task.result).data?.result;
  if (!plan) {
    return undefined;
  }
  return { ...plan, hotels: sortHotelsByRoute(plan.hotels, plan.flights) };
}
