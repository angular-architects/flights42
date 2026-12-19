import { HttpAgent, randomUUID, type State } from '@ag-ui/client';
import { inject } from '@angular/core';
import {
  CopilotKit,
  type FrontendToolConfig,
  type HumanInTheLoopConfig,
  registerComponent,
  type RegisterComponentConfig,
  registerFrontendTool,
  registerHumanInTheLoop,
  registerRenderToolCall,
  type RenderToolCallConfig,
} from '@copilotkit/angular';
import {
  exportA2UICatalog,
  GENERATIVE_UI_CONFIG,
} from '@copilotkit/angular/generative-ui';
import {
  basicCatalog,
  createA2uiAdapter,
  toA2uiCatalog,
} from '@standard_ui/a2ui';
import { StandardUIMiddleware } from '@standard_ui/ag-ui/middleware';

import {
  attachSentFilter,
  developerMessagesAsUser,
  hideA2uiActivities,
  omitCatalog,
} from './agent-middlewares';

export interface InitAgentStoreConfig {
  agentId: string;
  url: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  frontendTools?: readonly FrontendToolConfig<any>[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  toolCallRenderer?: readonly RenderToolCallConfig<any>[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  humanInTheLoop?: readonly HumanInTheLoopConfig<any>[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  components?: readonly RegisterComponentConfig<any>[];
  useServerMemory?: boolean;
  initialState?: State;
}

export function initAgentStore(config: InitAgentStoreConfig): void {
  const copilotKit = inject(CopilotKit);
  const generativeUI = inject(GENERATIVE_UI_CONFIG, { optional: true });

  const httpAgent = new HttpAgent({
    agentId: config.agentId,
    url: config.url,
    threadId: randomUUID(),
    initialState: config.initialState,
  });

  // Mastra drops 'developer' messages, so send them as 'user' messages
  httpAgent.use(developerMessagesAsUser);
  if (config.useServerMemory) {
    // Server memory already has the history, so only send new messages
    attachSentFilter(httpAgent);
  }
  if (generativeUI) {
    const exported = toA2uiCatalog(exportA2UICatalog(generativeUI.ui));
    // The adapter wrongly rejects strings for CopilotKit's formatDate
    // (string | number), so use A2UI's own function definitions.
    const catalog = {
      ...exported,
      functions: { ...exported.functions, ...basicCatalog.functions },
    };
    const adapter = createA2uiAdapter({ catalogs: [catalog] });
    httpAgent.use(
      hideA2uiActivities,
      new StandardUIMiddleware({ a2uiActivities: { adapter } }),
      omitCatalog,
    );
  }

  copilotKit.updateRuntime({
    selfManagedAgents: {
      ...copilotKit.agents(),
      [config.agentId]: httpAgent,
    },
  });

  for (const tool of config.frontendTools ?? []) {
    registerFrontendTool({
      ...tool,
      agentId: config.agentId,
    });
  }

  for (const toolCall of config.toolCallRenderer ?? []) {
    registerRenderToolCall({ ...toolCall, agentId: config.agentId });
  }

  for (const tool of config.humanInTheLoop ?? []) {
    registerHumanInTheLoop({ ...tool, agentId: config.agentId });
  }

  for (const component of config.components ?? []) {
    registerComponent({ ...component, agentId: config.agentId });
  }
}
