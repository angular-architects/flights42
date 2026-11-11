import { randomUUID } from 'node:crypto';

import type { AgentToRendererMessage } from '@a2ui/agent';
import { TICKETING_CATALOG_ID } from '@flights42/a2ui-catalog/catalog-id';

import { expressToComponents } from '../a2ui/a2ui-express.js';
import { applyMacros } from '../a2ui/simple-macros/apply-macros.js';
import { toA2uiMessages } from '../a2ui/simple-macros/to-a2ui-messages.js';
import { dashboardFormat } from './dashboard-format.js';
import { dashboardMacros } from './dashboard-macros.js';

export interface CompiledDashboard {
  surfaceId: string;
  messages: AgentToRendererMessage[];
}

export async function compileDashboard(
  express: string,
): Promise<CompiledDashboard> {
  const components = expressToComponents(dashboardFormat, express);
  const applied = await applyMacros(components, dashboardMacros);
  const surfaceId = `dashboard-${randomUUID()}`;
  const messages = toA2uiMessages(surfaceId, TICKETING_CATALOG_ID, applied);
  return { surfaceId, messages };
}
