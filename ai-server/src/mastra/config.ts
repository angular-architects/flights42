import { openai } from '@ai-sdk/openai';
import type { MastraModelConfig } from '@mastra/core/llm';

/**
 * Central model used by all Mastra agents in this project.
 * Change this single value to switch the model everywhere.
 */
export const model = openai('gpt-5.6-luna') satisfies MastraModelConfig;
export const modelAdvancedTasks = openai(
  'gpt-5.6-terra',
) satisfies MastraModelConfig;

export const defaultOptions = {
  providerOptions: {
    openai: {
      serviceTier: 'priority' as const,
    },
  },
};
