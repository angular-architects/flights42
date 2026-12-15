import { Catalog } from '@a2ui/web_core/catalog';
import { basicCatalog } from '@a2ui/web_core/catalogs/basic/v1';
import { TICKETING_CATALOG_ID } from '@flights42/a2ui-catalog/catalog-id';
import { checkInDescription } from '@flights42/a2ui-catalog/check-in-schema';
import {
  ticketSchema,
  ticketWidgetDescription,
} from '@flights42/a2ui-catalog/ticket-widget-schema';
import { z } from 'zod';

const bindingSchema = z.strictObject({ '@path': z.string() });

const ticketWidgetSchema = z.strictObject({
  component: z.literal('TicketWidget'),
  ticket: z.union([ticketSchema, bindingSchema]),
});

const checkInSchema = z.strictObject({
  '@call': z.literal('checkIn'),
  args: z.strictObject({ flightId: z.union([z.number(), bindingSchema]) }),
});

const extensions = Catalog.fromJson({
  protocolVersion: '1.0',
  catalogId: TICKETING_CATALOG_ID,
  components: {
    TicketWidget: {
      ...z.toJSONSchema(ticketWidgetSchema),
      description: ticketWidgetDescription,
    },
  },
  functions: {
    checkIn: {
      ...z.toJSONSchema(checkInSchema),
      description: checkInDescription,
      returnType: 'void',
    },
  },
});

export const ticketingCatalog = basicCatalog.derive({
  catalogId: TICKETING_CATALOG_ID,
  components: [
    'Text',
    'Image',
    'Row',
    'Column',
    'List',
    'Card',
    'Divider',
    'Button',
    'TextField',
    ...extensions.components.values(),
  ],
  functions: ['formatString', 'formatDate', ...extensions.functions.values()],
});
