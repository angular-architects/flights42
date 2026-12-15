import {
  createGenerativeUI,
  standardUI,
} from '@copilotkit/angular/generative-ui';
import { TICKETING_CATALOG_ID } from '@flights42/a2ui-catalog/catalog-id';
import {
  checkInDescription,
  checkInSchema,
} from '@flights42/a2ui-catalog/check-in-schema';
import {
  ticketWidgetDescription,
  ticketWidgetSchema,
} from '@flights42/a2ui-catalog/ticket-widget-schema';
import { z } from 'zod';

import { BasicText } from './text/basic-text';
import { TicketWidget } from './ticket/ticket-widget';

const basicTextSchema = z.object({
  text: z.coerce.string().default(''),
  variant: z.enum(['body', 'caption']).optional(),
  weight: z.number().optional(),
});

const basicTextDescription = 'Displays Markdown text.';

export const ticketingUI = createGenerativeUI({
  id: TICKETING_CATALOG_ID,
  extends: [standardUI.omit(['Text'])],
  functions: {
    checkIn: {
      parameters: checkInSchema,
      description: checkInDescription,
    },
  },
  components: {
    // Currently, CopilotKit's Text only renders inline Markdown, no headings.
    Text: {
      props: basicTextSchema,
      description: basicTextDescription,
      component: BasicText,
    },
    TicketWidget: {
      props: ticketWidgetSchema,
      description: ticketWidgetDescription,
      component: TicketWidget,
    },
  },
});
