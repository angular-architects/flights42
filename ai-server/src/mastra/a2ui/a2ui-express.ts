import type { AgentToRendererMessage, ExpressFormat } from '@a2ui/agent';
import { DISPLAY_DSL } from '@flights42/feature-flags';

import type { A2uiComponent } from './simple-macros/macro.js';

export function compileExpress(
  format: ExpressFormat,
  express: string,
): AgentToRendererMessage[] {
  if (DISPLAY_DSL) {
    console.log('DSL', express);
  }

  const parts = format.createParser().parseResponse(express);
  return parts.flatMap((part) => (part.type === 'a2ui' ? part.a2ui : []));
}

export function expressToComponents(
  format: ExpressFormat,
  express: string,
): A2uiComponent[] {
  const messages = compileExpress(format, express);
  const components = messages.flatMap((message) => extractComponents(message));
  if (components.length === 0) {
    throw new Error('The express program renders no components');
  }
  return components;
}

function extractComponents(message: AgentToRendererMessage): A2uiComponent[] {
  if ('createSurface' in message) {
    return message.createSurface.components ?? [];
  }
  if ('updateComponents' in message) {
    return message.updateComponents.components;
  }
  return [];
}
