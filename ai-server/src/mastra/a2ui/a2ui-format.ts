import { ExpressFormat } from '@a2ui/agent';

import { ticketingCatalog } from './a2ui-catalog.js';

export const ticketingFormat = new ExpressFormat([ticketingCatalog], {
  version: '1.0',
  allowedMessages: ['createSurface', 'updateDataModel'],
});
