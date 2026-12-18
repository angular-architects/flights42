import { inject } from '@angular/core';
import { injectAgentStore } from '@copilotkit/angular';

import { ConfigService } from '../../shared/util-common/config-service';
import { initAgentStore } from '../../shared/util-copilotkit/init-agent-store';
import { TicketInfo } from '../data/ticket-info';
import { createFillCheckinFormTool } from './fill-checkin-form.tool';

const AGENT_ID = 'checkinAgent';

export function injectCheckinAgentStore(
  onExtracted: (ticket: TicketInfo) => void,
) {
  initAgentStore({
    agentId: AGENT_ID,
    url: inject(ConfigService).agUiUrlFor(AGENT_ID),
    frontendTools: [createFillCheckinFormTool(onExtracted)],
  });

  return injectAgentStore(AGENT_ID);
}
