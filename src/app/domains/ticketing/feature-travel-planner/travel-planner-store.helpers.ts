import { type Message } from '@copilotkit/angular';
import { addDays, format } from 'date-fns';

import { FlightInfo } from '../data/flight-info';
import { HotelInfo } from '../data/hotel-info';
import { sortHotelsByRoute } from './sort-hotels-by-route';
import { type TravelPlan } from './travel-plan-model';
import { type TravelRequest } from './travel-request-model';

const DAYS_UNTIL_DEPARTURE = 10;
const DATE_FORMAT = 'yyyy-MM-dd';

interface ShownWidget {
  name: string;
  props: Record<string, unknown>;
}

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

export function extractTravelPlan(
  messages: readonly Message[],
): TravelPlan | undefined {
  const widgets = collectWidgets(messages);
  const summaries = selectProp<string>(widgets, 'messageWidget', 'text');
  const flights = selectProp<FlightInfo>(widgets, 'flightWidget', 'flight');
  const hotels = selectProp<HotelInfo>(widgets, 'hotelWidget', 'hotel');

  if (flights.length === 0 && hotels.length === 0) {
    return undefined;
  }

  return {
    summary: summaries[0] ?? '',
    flights,
    hotels: sortHotelsByRoute(hotels, flights),
  };
}

function collectWidgets(messages: readonly Message[]): ShownWidget[] {
  const widgets: ShownWidget[] = [];
  for (const message of messages) {
    if (message.role !== 'assistant' || !message.toolCalls) {
      continue;
    }
    for (const toolCall of message.toolCalls) {
      const props = parseProps(toolCall.function.arguments);
      if (props) {
        widgets.push({ name: toolCall.function.name, props });
      }
    }
  }
  return widgets;
}

function selectProp<T>(
  widgets: readonly ShownWidget[],
  widgetName: string,
  propName: string,
): T[] {
  return widgets
    .filter((widget) => widget.name === widgetName)
    .map((widget) => widget.props[propName] as T | undefined)
    .filter((value): value is T => !!value);
}

function parseProps(args: string): Record<string, unknown> | undefined {
  try {
    const parsed: unknown = JSON.parse(args);
    if (parsed && typeof parsed === 'object') {
      return parsed as Record<string, unknown>;
    }
    return undefined;
  } catch {
    return undefined;
  }
}
