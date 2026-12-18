import type { AgentToRendererMessage } from '@a2ui/web_core/v1_0';

import { customCatalog } from './custom-catalog/custom-catalog';
import type { Passenger } from './custom-catalog/miles-progress-api';

export function createSurfaceMessages(
  surfaceId: string,
  passenger: Passenger,
): AgentToRendererMessage[] {
  return [
    {
      version: '1.0',
      createSurface: {
        surfaceId,
        catalogId: customCatalog.id,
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
            text: {
              '@call': 'formatId',
              args: {
                value: { '@path': '/passenger/id' },
              },
            },
            variant: 'body',
          },
          {
            id: 'passenger_first_name_label',
            component: 'Text',
            text: 'First name: ',
            variant: 'body',
          },
          {
            id: 'passenger_first_name_value',
            component: 'Text',
            text: { '@path': '/passenger/firstName' },
            variant: 'body',
          },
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
            text: {
              '@call': 'formatNumber',
              args: {
                value: { '@path': '/passenger/bonusMiles' },
                decimals: 0,
              },
            },
            variant: 'body',
          },
          {
            id: 'increase_button',
            component: 'Button',
            child: 'increase_button_label',
            action: {
              event: {
                name: 'increaseMiles',
                context: {
                  passenger: { '@path': '/passenger' },
                },
              },
            },
          },
          {
            id: 'increase_button_label',
            component: 'Text',
            text: 'Increase Miles',
            variant: 'body',
          },
          {
            id: 'miles_progress',
            component: 'MilesProgress',
            passenger: { '@path': '/passenger' },
          },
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
