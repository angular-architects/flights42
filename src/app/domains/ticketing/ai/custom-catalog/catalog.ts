import { createGenerativeUI } from '@copilotkit/angular/generative-ui';
import { TICKETING_CATALOG_ID } from '@flights42/a2ui-catalog/catalog-id';
import {
  checkInDescription,
  checkInSchema,
} from '@flights42/a2ui-catalog/check-in-schema';
import {
  ticketWidgetDescription,
  ticketWidgetSchema,
} from '@flights42/a2ui-catalog/ticket-widget-schema';

import { basicUI } from '../../../shared/util-copilotkit/basic-catalog/basic-ui';
import { TicketWidget } from './ticket/ticket-widget';

export const ticketingUI = createGenerativeUI({
  id: TICKETING_CATALOG_ID,
  extends: [basicUI],
  functions: {
    checkIn: {
      parameters: checkInSchema,
      description: checkInDescription,
    },
  },
  components: {
    // TODO: register our TicketWidget component under the name TicketWidget
    // HINT: use ticketWidgetSchema as props and ticketWidgetDescription as
    //       description
  },
});
