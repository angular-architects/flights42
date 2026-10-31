import { inject } from '@angular/core';
import { injectAgentStore } from '@copilotkit/angular';

import { messageWidget } from '../../shared/ui-assistant/widgets/message-widget';
import { ConfigService } from '../../shared/util-common/config-service';
import { initAgentStore } from '../../shared/util-copilotkit/init-agent-store';
import { initialTravelPlan } from './travel-plan-model';

const AGENT_ID = 'travelRefinementAgent';

export function injectTravelRefinementAgentStore() {
  initAgentStore({
    agentId: AGENT_ID,
    url: inject(ConfigService).agUiUrlFor(AGENT_ID),
    useServerMemory: true,
    components: [messageWidget],
    initialState: initialTravelPlan,
  });

  return injectAgentStore(AGENT_ID);
}
