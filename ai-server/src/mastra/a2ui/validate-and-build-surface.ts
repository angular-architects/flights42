import { randomUUID } from 'node:crypto';

import { A2UI_OPERATIONS_KEY } from '@ag-ui/a2ui-toolkit';

import { ticketingFormat } from './a2ui-format.js';
import type { RenderA2uiInput } from './render-a2ui.schema.js';

export const RENDER_A2UI_TOOL_NAME = 'render_a2ui';

export function validateAndBuildSurface(input: RenderA2uiInput) {
  const parser = ticketingFormat.createParser();
  const parts = parser.parseResponse(input.express, { wrapped: false });
  const messages = parts.flatMap((part) =>
    part.type === 'a2ui' ? part.a2ui : [],
  );

  const message = messages[0];
  if (messages.length !== 1 || !('createSurface' in message)) {
    throw new Error('The program must create exactly one surface.');
  }

  const surfaceId = `${message.createSurface.surfaceId}_${randomUUID()}`;
  const operation = {
    version: message.version,
    createSurface: { ...message.createSurface, surfaceId },
  };

  return { surfaceId, [A2UI_OPERATIONS_KEY]: [operation] };
}
