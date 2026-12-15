import { DirectJsonPromptGenerator } from '@a2ui/agent';
import {
  A2UI_PROTOCOL_V1_0,
  RENDER_A2UI_TOOL_GUIDELINES,
} from '@ag-ui/a2ui-middleware';

import { ticketingCatalog } from './a2ui-catalog.js';
import { RENDER_A2UI_TOOL_NAME } from './validate-and-build-surface.js';

const generator = new DirectJsonPromptGenerator([ticketingCatalog]);
const catalogInstructions = generator.generateCatalogInstructions();

const toolGuidelines = RENDER_A2UI_TOOL_GUIDELINES(
  RENDER_A2UI_TOOL_NAME,
  A2UI_PROTOCOL_V1_0,
);

export function withA2uiInstructions(systemInstructions: string): string {
  // Alternative: let the client send its catalog in forwardedProps.
  // Drawback: the client controls this prompt part (prompt injection).

  const prompt = `
    ${systemInstructions}

    ## A2UI Protocol Instructions

    ${toolGuidelines}

    ${catalogInstructions}

    ### Additional rules

    These rules win over the ones above:

    - Only use the components and props of the Catalog Schema. "Title", "Metric",
      "Icon" and the prop "gap" from "How to call render_a2ui" do NOT exist here.
    - Write headings as Markdown in a Text: "## My flights", "### Graz".
    - Component ids start with a letter and contain only letters, digits and
      underscores, no dashes.
    - Bind the "value" of every input to a path, otherwise it is read-only.
  `;

  return prompt;
}
