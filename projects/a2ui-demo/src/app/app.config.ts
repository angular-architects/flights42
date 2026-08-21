import {
  BasicCatalog,
  provideA2UI,
  provideMarkdownRenderer,
} from '@a2ui/angular';
import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { marked } from 'marked';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideA2UI({
      // TODO: Register custom catalog i/o BasicCatalog
      catalogs: [new BasicCatalog()],
    }),
    provideMarkdownRenderer(async (markdown) =>
      marked.parse(String(markdown ?? '')),
    ),
  ],
};
