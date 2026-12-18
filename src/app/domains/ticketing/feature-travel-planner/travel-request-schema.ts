import { required, schema } from '@angular/forms/signals';

import { TravelRequest } from './travel-request-model';

export const travelRequestSchema = schema<TravelRequest>((path) => {
  required(path.from);
  required(path.to);
});
