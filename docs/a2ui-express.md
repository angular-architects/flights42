# A2UI Express for the ticketing chat

Status: plan, nothing executed. Written 2026-12-16 on `copilotkit-v2.0.0-rc`
(`55e20607`). The server code and the Express snippets below were tried out in
a scratchpad against our catalog, but not with a real model.

## Goal

The model writes [A2UI Express](https://a2ui.org/) instead of A2UI JSON. The
server compiles it to the same A2UI 1.0 message as today.

```
root = Column([head, rows])
head = Row([Text("**To**", weight=2), Text("**Action**", weight=1)])
rows = Column(_template($/flights, row))
row = Row([Text($to, weight=2), Column([Button(Text("Check in"), action=checkIn($id))], weight=1)])
$/flights = [{id: 1, to: "Hamburg"}]
```

Measured with our catalog:

|                                   | JSON          | Express       |
| --------------------------------- | ------------- | ------------- |
| Model output for a sample surface | 1,203 chars   | 681 chars     |
| A2UI part of the prompt           | ~14,300 chars | ~13,400 chars |

The open question is reliability: models know JSON better than Express. Phase C
answers it.

## Decisions

1. **Own branch, no feature flag.** Create it from `copilotkit-v2.0.0-rc`. JSON
   stays available there for comparison.
2. **One string argument.** `render_a2ui` takes `{ express }` instead of
   `surfaceId`, `components` and `data`.
3. **One `ExpressFormat` for prompt and parser**, so both use the same catalog
   and version.
4. **Tags are optional.** The official rules demand `<a2ui>` tags. With
   `wrapped: false` the parser accepts a program with or without them.
5. **The server owns the surface id.** It appends a UUID, as today. A repeated
   id would change an older surface further up in the chat.
6. **The dashboard stays as it is.** Its agent already writes a compact spec,
   never A2UI. The client does not change either.

## Phase A: baseline with the current JSON version

Needs the real model, so ask the user before running it. Run each prompt three
times and note: valid on the first call, failed `render_a2ui` calls, output
tokens, correct result.

| #   | Prompt                                         | Expected                                     |
| --- | ---------------------------------------------- | -------------------------------------------- |
| 1   | Gib mir meine Flüge als Tabelle                | aligned columns, all booked flights          |
| 2   | Zeig meine Flüge als Karten mit Check-in       | click opens the check-in page, no agent call |
| 3   | Ich möchte einen Flug suchen                   | editable form; submit leads to `findFlights` |
| 4   | Zeig mir mein Ticket für den Flug nach Hamburg | one `TicketWidget`                           |
| 5   | Tabelle nur mit den verspäteten Flügen         | only delayed flights, formatted dates        |

## Phase B: switch the server

All paths are relative to `ai-server/src/mastra`.

**`a2ui/a2ui-format.ts`** (new)

```ts
import { ExpressFormat } from '@a2ui/agent';

import { ticketingCatalog } from './a2ui-catalog.js';

export const ticketingFormat = new ExpressFormat([ticketingCatalog], {
  version: '1.0',
  allowedMessages: ['createSurface'],
});
```

`allowedMessages` only shortens the prompt: the rules for updating and deleting
surfaces disappear. The parser does not enforce it, see the check below.

**`a2ui/render-a2ui.schema.ts`**

```ts
export const renderA2uiInputSchema = z.object({
  express: z
    .string()
    .describe('Complete A2UI Express program that creates one surface.'),
});
```

**`a2ui/validate-and-build-surface.ts`**

```ts
export function validateAndBuildSurface(input: RenderA2uiInput) {
  const parser = ticketingFormat.createParser();
  const parts = parser.parseResponse(input.express, { wrapped: false });
  const messages = parts.flatMap((part) => {
    return part.type === 'a2ui' ? part.a2ui : [];
  });

  const message = messages[0];
  if (messages.length !== 1 || !('createSurface' in message)) {
    throw new Error('The program must create exactly one surface.');
  }

  const surfaceId = `${message.createSurface.surfaceId}_${randomUUID()}`;
  const operation = {
    ...message,
    createSurface: { ...message.createSurface, surfaceId },
  };

  return { surfaceId, [A2UI_OPERATIONS_KEY]: [operation] };
}
```

`validatePayload` is no longer needed. The parser already rejects unknown
components, props and functions, wrong enum values, missing children and a
missing `root`. Its messages name the problem and often the allowed values, so
the model can correct itself.

**`a2ui/with-a2ui-instructions.ts`**

Replace the AG-UI guidelines and the JSON catalog with the Express versions:

```ts
const promptGenerator = ticketingFormat.promptGenerator;
const expressRules = promptGenerator.generateBaseRules();
const catalogInstructions = promptGenerator.generateCatalogInstructions();
```

The prompt keeps its order: rules, catalog, own rules at the end.

```
### Additional rules

These rules win over the ones above:

- Pass the program as the "express" argument of render_a2ui. NEVER write it as
  text.
- Create exactly one surface per call.
- NEVER add an action that nobody asked for, such as Event("click"). Leave out
  the Button instead.
- Write headings as Markdown in a Text: "## My flights", "### Graz".
- Bind the value of every input to a path, otherwise it is read-only.
```

The third rule is needed because the official rule 14 asks for a dummy
`Event("click")` when a button has no clear action. The rules about component
ids and about `Title`, `Metric`, `Icon` and `gap` go away together with the
AG-UI text.

**`agents/ticketing-agent.prompt.ts`**

Only the JSON notation changes, not the behaviour:

| Today                                             | Express                                                                                  |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `{ "@path": "/..." }`, pre-filled via "data"      | `$/form/from`, pre-filled with `$/form = {from: "", to: ""}`                             |
| numeric "weight"                                  | `weight=<number>`                                                                        |
| `{ "functionCall": { "@call": "checkIn", ... } }` | `checkIn(<flightId>)`, inside a template `checkIn($id)`                                  |
| `{ "event": { "name": "submitAnswer", ... } }`    | `Event("submitAnswer", {from: $/form/from, to: $/form/to}, userMessage="<short label>")` |

Done when:

- `npx tsc -p ai-server/tsconfig.json` and `npm run lint -- --fix` pass.
- A scratchpad script confirms the table, form, ticket and `checkIn` programs.
  It also confirms that two surfaces, `update=true`, `deleteSurface`, an unknown
  component and a syntax error are rejected.
- `git grep` finds no JSON notation in the two prompt files.
- The compiled surfaces render in the browser, and "Check in" opens the check-in
  page.

## Phase C: compare with the real model

Ask the user to restart `mastra dev`, then repeat the runs of phase A.

Keep Express if it is valid on the first call at least as often as JSON and all
five results are correct. Otherwise try these in order, one at a time:

1. Add one or two examples through the `examples` option of `ExpressFormat`, and
   append `promptGenerator.generateExamples()` to the prompt. The two calls from
   phase B do not include them.
2. Use `modelAdvancedTasks` for the ticketing agent.
3. Stay with JSON and document the numbers here.

Two mistakes pass the validation, so look for them by eye: inputs that are not
bound to a path, and invented events.

## Out of scope

- **Macros and Express for the dashboard**, as on `AGU-a2ui-express`. That branch
  uses A2UI 0.9 and `@a2ui/agent` 0.1.0, so its catalog code does not apply here.
- **Streaming.** The SDK can read Express while it arrives, but our tool gets the
  finished program.
