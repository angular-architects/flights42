import type { ContextWithMastra } from '@mastra/core/server';

export function getInfoHandler(c: ContextWithMastra): Response {
  return c.json({ name: 'Mastra', dashboardCaching: true });
}
