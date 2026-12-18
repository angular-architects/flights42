import {
  createGenerativeUI,
  standardUI,
} from '@copilotkit/angular/generative-ui';
import { basicCatalog } from '@standard_ui/a2ui';
import { z } from 'zod';

import { BasicButton } from './basic-button';
import { BasicText } from './basic-text';

const basicTextSchema = z.object({
  text: z.coerce.string().default(''),
  variant: z.enum(['body', 'caption']).optional(),
  weight: z.number().optional(),
});

const basicButtonSchema = z.object({
  variant: z.enum(['default', 'primary', 'borderless']).optional(),
  weight: z.number().optional(),
  checks: z.array(z.any()).optional(),
  // Not used, but CopilotKit only accepts checks for components with a value.
  value: z.any().optional(),
});

// The A2UI Basic Catalog, rendered with CopilotKit's standard components.
export const basicUI = createGenerativeUI({
  id: basicCatalog.catalogId,
  extends: [standardUI.omit(['Text', 'Button'])],
  components: {
    // Currently, CopilotKit's Text only renders inline Markdown, no headings.
    Text: {
      props: basicTextSchema,
      description: 'Displays Markdown text.',
      component: BasicText,
    },
    // CopilotKit calls the button's event onClick, A2UI calls it action.
    Button: {
      props: basicButtonSchema,
      slots: { child: 'single' },
      events: { action: { parameters: z.object({}) } },
      description: 'Triggers an action.',
      component: BasicButton,
    },
  },
});
