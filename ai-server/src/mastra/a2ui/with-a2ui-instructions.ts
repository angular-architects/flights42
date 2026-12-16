import { ticketingFormat } from './a2ui-format.js';
import { RENDER_A2UI_TOOL_NAME } from './validate-and-build-surface.js';

const promptGenerator = ticketingFormat.promptGenerator;
const expressRules = promptGenerator.generateBaseRules();
const catalogInstructions = promptGenerator.generateCatalogInstructions();

export function withA2uiInstructions(systemInstructions: string): string {
  // Alternative: let the client send its catalog in forwardedProps.
  // Drawback: the client controls this prompt part (prompt injection).

  const prompt = `
    ${systemInstructions}

    ## A2UI Protocol Instructions

    ${expressRules}

    ${catalogInstructions}

    ### Additional rules

    These rules win over the ones above:

    - Pass the program as the "express" argument of ${RENDER_A2UI_TOOL_NAME}.
      NEVER write it as text.
    - Create exactly one surface per call.
    - Assign a component to "root" directly: root = Column([...]). NEVER assign
      another variable: root = content.
    - NEVER put _template into an array. Give it its own Column or List:
      root = Column([header, Column(_template($/flights, row))]).
    - NEVER add an action that nobody asked for, such as Event("click"). Leave
      out the Button instead.
    - Write headings as Markdown in a Text: "## My flights", "### Graz".
    - A text that mixes words and data needs formatString:
      Text(formatString("\${from} → \${to}")). A plain string shows the
      placeholders as they are. A single value needs only its path: Text($from).
    - Show every date with formatDate directly in the Text:
      Text(formatDate($date, "dd.MM.yyyy HH:mm")). NEVER write a converted date
      by hand and NEVER use formatDate inside formatString.
    - Bind the "value" of every input to a path, otherwise it is read-only.
  `;

  return prompt;
}
