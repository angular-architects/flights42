import { expectEvals } from '@mastra/evals/vitest';
import { test } from 'vitest';

import { mastra } from '../index.js';
import { calledWith } from '../scorers/called-with.js';

test('ticketingAgent: Cancel my flight to France', async () => {
  const agent = mastra.getAgent('ticketingAgent');

  await expectEvals({
    target: agent,
    data: Array(2).fill({ input: 'Cancel my flight to France' }),
    gates: [calledWith('cancelFlightTool', { flightId: 516 })],
  }).toPass();
});
