import { type AbstractAgent, type MiddlewareFunction } from '@ag-ui/client';
import {
  exportA2UICatalog,
  type GenerativeUI,
} from '@copilotkit/angular/generative-ui';
import {
  type A2uiCatalog,
  basicCatalog,
  createA2uiAdapter,
  toA2uiCatalog,
} from '@standard_ui/a2ui';
import {
  A2UI_ACTIVITY_TYPE,
  ACTIVITY_TYPE,
  STANDARD_UI_KEY,
} from '@standard_ui/ag-ui';
import { StandardUIMiddleware } from '@standard_ui/ag-ui/middleware';
import { filter } from 'rxjs';

export function attachA2uiTransport(
  agent: AbstractAgent,
  ui: GenerativeUI,
): void {
  const catalog = extendBasicCatalog(ui);
  const adapter = createA2uiAdapter({ catalogs: [catalog] });
  agent.use(
    hideA2uiActivities,
    new StandardUIMiddleware({ a2uiActivities: { adapter } }),
    sendA2uiOnly,
  );
}

function extendBasicCatalog(ui: GenerativeUI): A2uiCatalog {
  const exported = exportA2UICatalog(ui);
  const registered = toA2uiCatalog(exported);
  return {
    ...basicCatalog,
    catalogId: registered.catalogId,
    components: { ...registered.components, ...basicCatalog.components },
    functions: { ...registered.functions, ...basicCatalog.functions },
  };
}

const hideA2uiActivities: MiddlewareFunction = (input, next) => {
  const events = next.run(input);
  return events.pipe(
    filter((event) => event['activityType'] !== A2UI_ACTIVITY_TYPE),
  );
};

const sendA2uiOnly: MiddlewareFunction = (input, next) => {
  const messages = input.messages.filter(
    (message) =>
      message.role !== 'activity' || message.activityType !== ACTIVITY_TYPE,
  );
  const forwardedProps = { ...input.forwardedProps };
  delete forwardedProps[STANDARD_UI_KEY];
  delete forwardedProps['copilotkit'];
  return next.run({ ...input, messages, forwardedProps });
};
