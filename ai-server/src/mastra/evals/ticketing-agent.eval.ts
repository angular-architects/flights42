/* eslint-disable @typescript-eslint/no-unused-vars */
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

  // TODO: Call await expectEvals({ ... }).toPass() for the agent:
  //       - run the item 5 times with a concurrency of 5
  //       - gate: the agent called the findBookedFlightsTool
  //       - scorer: use the scorer above with a threshold of 0.8
});
