import { BasicCatalog } from '@a2ui/angular';
import type { AgentToRendererMessage } from '@a2ui/web_core/v1_0';

import type { Passenger } from './custom-catalog/miles-progress-api';

const basicCatalogId = new BasicCatalog().id;

export function createSurfaceMessages(
  surfaceId: string,
  passenger: Passenger,
): AgentToRendererMessage[] {
  return [
    {
      version: '1.0',
      createSurface: {
        surfaceId,
        catalogId: basicCatalogId,
      },
    },
    {
      version: '1.0',
      updateComponents: {
        surfaceId,
        components: [
          {
            id: 'root',
            component: 'Column',
            children: ['passenger_card', 'miles_progress'],
          },
          {
            id: 'passenger_card',
            component: 'Card',
            child: 'passenger_card_column',
          },
          {
            id: 'passenger_card_column',
            component: 'Column',
            children: ['headline', 'details', 'increase_button'],
          },
          {
            id: 'headline',
            component: 'Text',
            text: '## Passenger Card',
          },
          {
            id: 'details',
            component: 'Row',
            children: ['labels_column', 'values_column'],
            align: 'start',
          },
          {
            id: 'labels_column',
            component: 'Column',
            children: [
              'passenger_id_label',
              'passenger_first_name_label',
              'passenger_last_name_label',
              'passenger_bonus_miles_label',
            ],
          },
          {
            id: 'values_column',
            component: 'Column',
            children: [
              'passenger_id_value',
              'passenger_first_name_value',
              'passenger_last_name_value',
              'passenger_bonus_miles_value',
            ],
          },
          {
            id: 'passenger_id_label',
            component: 'Text',
            text: 'ID: ',
            variant: 'body',
          },
          {
            id: 'passenger_id_value',
            component: 'Text',
            text: { '@path': '/passenger/id' },
            variant: 'body',
          },
          // TODO: Add label for firstName
          { id: 'passenger_first_name_label', component: 'Text', text: '' },

          // TODO: Add value for firstName
          { id: 'passenger_first_name_value', component: 'Text', text: '' },
          {
            id: 'passenger_last_name_label',
            component: 'Text',
            text: 'Last name: ',
            variant: 'body',
          },
          {
            id: 'passenger_last_name_value',
            component: 'Text',
            text: { '@path': '/passenger/lastName' },
            variant: 'body',
          },
          {
            id: 'passenger_bonus_miles_label',
            component: 'Text',
            text: 'Bonus miles: ',
            variant: 'body',
          },
          {
            id: 'passenger_bonus_miles_value',
            component: 'Text',
            // TODO: Format bonus miles using a comma as thousands separator
            //       Example: 1,200 for 1200
            text: { '@path': '/passenger/bonusMiles' },
            variant: 'body',
          },

          // TODO: Add button with label "Increase Miles"
          //       Replace the following text component by a button
          //       Trigger an action increaseMiles providing a context with
          //       the passenger
          { id: 'increase_button', component: 'Text', text: '' },

          // TODO: Use Custom MilesProgress component
          //       Replace the following Text component by a MilesProgress
          // HINT: Switch to custom catalog in app.config.ts first
          { id: 'miles_progress', component: 'Text', text: '' },
        ],
      },
    },
    {
      version: '1.0',
      updateDataModel: {
        surfaceId,
        path: '/passenger',
        value: passenger,
      },
    },
  ];
}
