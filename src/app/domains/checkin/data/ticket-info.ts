import { z } from 'zod';

export const TicketInfoSchema = z.object({
  ticketId: z
    .string()
    .describe('Booking reference / PNR or ticket id printed on the ticket')
    .optional(),
  passenger: z
    .object({
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      email: z.string().optional(),
      passport: z
        .object({
          passportNumber: z.string().optional(),
          issuedOn: z
            .string()
            .describe('Issue date in YYYY-MM-DD format if visible')
            .optional(),
          validUntil: z
            .string()
            .describe('Expiry date in YYYY-MM-DD format if visible')
            .optional(),
          issuingAuthority: z.string().optional(),
        })
        .optional(),
    })
    .optional(),
  flight: z
    .object({
      flightNumber: z.string().optional(),
      from: z
        .string()
        .describe('IATA code or city name of departure airport')
        .optional(),
      to: z
        .string()
        .describe('IATA code or city name of arrival airport')
        .optional(),
      departureAt: z.string().describe('ISO datetime if visible').optional(),
      seat: z.string().optional(),
      gate: z.string().optional(),
      boardingTime: z.string().optional(),
      cabinClass: z.string().optional(),
    })
    .optional(),
  notes: z.string().describe('Anything noteworthy or unreadable').optional(),
});

export type TicketInfo = z.infer<typeof TicketInfoSchema>;

export const initTicketInfo: TicketInfo = {};
