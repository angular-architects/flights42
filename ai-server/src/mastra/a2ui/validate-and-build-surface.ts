import { randomUUID } from 'node:crypto';

import { validatePayload } from '@a2ui/agent';
import { A2UI_OPERATIONS_KEY } from '@ag-ui/a2ui-toolkit';
import { TICKETING_CATALOG_ID } from '@flights42/a2ui-catalog/catalog-id';

import { ticketingCatalog } from './a2ui-catalog.js';
import type { RenderA2uiInput } from './render-a2ui.schema.js';

export const RENDER_A2UI_TOOL_NAME = 'render_a2ui';

export function validateAndBuildSurface(input: RenderA2uiInput) {
  const surfaceId = `${input.surfaceId}_${randomUUID()}`;
  const message = {
    version: '1.0',
    createSurface: {
      surfaceId,
      catalogId: TICKETING_CATALOG_ID,
      dataModel: input.data ?? {},
      components: input.components,
    },
  };

  validatePayload([ticketingCatalog], [message]);

  return { surfaceId, [A2UI_OPERATIONS_KEY]: [message] };
}
