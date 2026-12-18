import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { registerGenerativeUIFunction } from '@copilotkit/angular/generative-ui';

import { ticketingUI } from './catalog';

export function registerCheckInFunction(): void {
  const router = inject(Router);
  registerGenerativeUIFunction(ticketingUI, 'checkIn', async (args) => {
    await router.navigate(['/checkin', { ticketId: args.flightId }]);
  });
}
