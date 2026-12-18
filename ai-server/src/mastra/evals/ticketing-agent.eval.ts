import { checks } from '@mastra/evals/checks';
import { expectEvals } from '@mastra/evals/vitest';
import { test } from 'vitest';

import { mastra } from '../index.js';

const cases = [
  {
    input: 'Did I book France?',
    groundTruth: 'Yes, the flight from Graz to Paris is booked',
  },
  {
    input: 'Show my flight to France',
    groundTruth: 'Shows the booked flight from Graz to Paris and no other',
  },
];

test.for(cases)('ticketingAgent: $input', async (item) => {
  const agent = mastra.getAgent('ticketingAgent');
  const scorer = mastra.getScorer('answerScorer');

  await expectEvals({
    target: agent,
    data: Array(5).fill(item),
    concurrency: 5,
    gates: [checks.calledTool('findBookedFlightsTool')],
    scorers: [{ scorer, threshold: 0.8 }],
  }).toPass();
});
