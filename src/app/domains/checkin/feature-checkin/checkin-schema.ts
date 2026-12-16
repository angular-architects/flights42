import { required, schema } from '@angular/forms/signals';

import { CheckinInfo } from '../data/checkin-info';

export const checkinSchema = schema<CheckinInfo>((path) => {
  required(path.ticketId);
  required(path.passenger.phoneNumber);
});
