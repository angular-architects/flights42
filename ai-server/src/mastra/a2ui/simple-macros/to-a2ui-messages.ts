import type { AgentToRendererMessage } from '@a2ui/agent';

import type { AppliedMacros } from './apply-macros.js';

const A2UI_VERSION = '1.0' as const;

export function toA2uiMessages(
  surfaceId: string,
  catalogId: string,
  applied: AppliedMacros,
): AgentToRendererMessage[] {
  const messages: AgentToRendererMessage[] = [
    {
      version: A2UI_VERSION,
      createSurface: { surfaceId, catalogId },
    },
    {
      version: A2UI_VERSION,
      updateComponents: { surfaceId, components: applied.components },
    },
  ];
  for (const entry of applied.data) {
    messages.push({
      version: A2UI_VERSION,
      updateDataModel: { surfaceId, path: entry.path, value: entry.value },
    });
  }
  return messages;
}
