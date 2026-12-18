import { createScorer } from '@mastra/core/evals';

// Checks a subset of the args; trajectory scorers only support exact matches.
export function calledWith(
  toolName: string,
  expectedArgs: Record<string, unknown>,
) {
  return createScorer({
    id: `called-with-${toolName}`,
    description: `Checks the arguments passed to ${toolName}`,
    type: 'agent',
  }).generateScore((context) => {
    const keys = Object.keys(expectedArgs);
    const parts = context.run.output.flatMap(
      (message) => message.content.parts,
    );

    const match = parts.some((part) => {
      if (part.type !== 'tool-invocation') {
        return false;
      }

      const call = part.toolInvocation;
      return (
        call.toolName === toolName &&
        keys.every((key) => call.args[key] === expectedArgs[key])
      );
    });

    return match ? 1 : 0;
  });
}
