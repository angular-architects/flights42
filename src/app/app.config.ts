import { HttpAgent } from '@ag-ui/client';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideCopilotKit } from '@copilotkit/angular';
import { provideGenerativeUI } from '@copilotkit/angular/generative-ui';
import { provideMarkdown } from 'ngx-markdown';

import { routes } from './app.routes';
import { BackendInfoService } from './domains/shared/util-common/backend-info-service';
import { ConfigService } from './domains/shared/util-common/config-service';
import { ticketingUI } from './domains/ticketing/ai/custom-catalog/catalog';
import { registerCheckInFunction } from './domains/ticketing/ai/custom-catalog/check-in-function';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideAppInitializer(async () => {
      const configService = inject(ConfigService);
      const backendInfoService = inject(BackendInfoService);
      await configService.load();
      void backendInfoService.load();
    }),
    provideRouter(routes, withComponentInputBinding()),

    provideCopilotKit({
      defaultToolRendering: true,
      enableInspector: false,
      agents: { default: new HttpAgent({ url: '' }) },
    }),

    provideGenerativeUI({ ui: ticketingUI }),
    provideAppInitializer(() => registerCheckInFunction()),

    // TODO: Activate the MCP Apps support with our mcpAppsConfig

    provideMarkdown(),
  ],
};
