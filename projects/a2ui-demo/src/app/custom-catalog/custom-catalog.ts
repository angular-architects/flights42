import {
  AngularCatalog,
  BASIC_COMPONENTS,
  BASIC_FUNCTIONS,
  createComponentImplementation,
} from '@a2ui/angular';

import { formatIdImplementation } from './format-id';
import { MilesProgress } from './miles-progress';
import { milesProgressApi } from './miles-progress-api';

export const customCatalog = new AngularCatalog(
  'https://example.com/catalogs/flights42-a2ui-demo',
  '1.0',
  [
    ...BASIC_COMPONENTS,
    createComponentImplementation(milesProgressApi, MilesProgress),
  ],
  [...BASIC_FUNCTIONS, formatIdImplementation],
);
