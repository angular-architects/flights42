import type { ComponentApi } from '@a2ui/web_core';
import { z } from 'zod/v3';

import { binding } from './utils';

export const passengerSchema = z.object({
  id: z.number(),
  firstName: z.string(),
  lastName: z.string(),
  bonusMiles: z.number(),
});

export type Passenger = z.infer<typeof passengerSchema>;

const milesProgressSchema = z
  .object({
    passenger: binding(passengerSchema),
  })
  .strict();

// The cast is needed because @a2ui/web_core ships its own copy of Zod.
export const milesProgressApi: ComponentApi = {
  name: 'MilesProgress',
  schema: milesProgressSchema as unknown as ComponentApi['schema'],
};
