import { z } from 'zod';

export const checkInSchema = z.object({
  flightId: z.coerce.number(),
});

export const checkInDescription = `
Opens the check-in page for a booked flight. Runs in the browser; the agent is
not called.
`;
