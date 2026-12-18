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
    const question = getUserMessageFromRunInput(context.run.input);
    const answer = JSON.stringify(context.run.output);

    return `
      The assistant answers by calling tools, so its answer consists
      of its text, its tool calls and their results.

      Question: ${question}
      Expected answer: ${context.run.groundTruth}
      Answer: ${answer}

      Score 1 if the answer matches the expected answer, otherwise 0.
    `;
  },
});
