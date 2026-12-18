/* eslint-disable @typescript-eslint/no-unused-vars */
import { createScorer } from '@mastra/core/evals';
import { getUserMessageFromRunInput } from '@mastra/evals/scorers/utils';

import { model } from '../config.js';

export const answerScorer = createScorer({
  id: 'answer-scorer',
  description: 'Compares the answer with the expected answer',
  type: 'agent',
  judge: {
    model,
    instructions: 'You grade the answers of a flight booking assistant.',
  },
}).generateScore({
  description: 'Score the answer against the expected answer',
  createPrompt: (context) => {
    // TODO: Return a prompt that lets the judge compare the agent's answer
    //       (context.run.output) with the expected one (context.run.groundTruth)
    //       - getUserMessageFromRunInput(context.run.input) returns the question
    //       - ask for the score 1 if the answer matches, otherwise 0
    return `not implemented`;
  },
});
