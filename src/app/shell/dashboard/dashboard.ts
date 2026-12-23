import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CopilotActivity, CopilotKit, type Message } from '@copilotkit/angular';

import { SimpleTooltip } from '../../domains/shared/ui-common/simple-tooltip';
import {
  type BackendInfo,
  BackendInfoService,
} from '../../domains/shared/util-common/backend-info-service';
import {
  reset as resetChat,
  sendMessage,
} from '../../domains/shared/util-copilotkit/agent-store-helper';
import { injectDashboardAgentStore } from './dashboard-agent-store';
import { DashboardPrefs } from './dashboard-prefs';
import { examplePrompts } from './example-prompts';

type ActivityMessage = Extract<Message, { role: 'activity' }>;

interface DashboardToolCall {
  id: string;
  name: string;
  argsText: string;
  status: 'pending' | 'complete';
}

@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, CopilotActivity, SimpleTooltip],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly copilotKit = inject(CopilotKit);
  private readonly backendInfo = inject(BackendInfoService).info;

  protected readonly chat = injectDashboardAgentStore();
  protected readonly agentId = computed(() => this.chat().agent.agentId ?? '');
  protected readonly message = signal('');
  protected readonly preventCaching = inject(DashboardPrefs).preventCaching;
  protected readonly cachingHint = computed(() =>
    toCachingHint(this.backendInfo()),
  );

  protected readonly activities = computed<ActivityMessage[]>(() =>
    this.chat()
      .messages()
      .filter((message) => message.role === 'activity'),
  );

  protected readonly hasOutput = computed(() => this.activities().length > 0);

  protected readonly allToolCalls = computed<DashboardToolCall[]>(() =>
    collectToolCalls(this.chat().messages()),
  );

  protected readonly currentStatus = computed<string>(() =>
    deriveCurrentStatus(this.allToolCalls(), this.chat().isRunning()),
  );

  protected readonly showToolDetails = signal(false);

  protected submit(): void {
    const content = this.message().trim();
    if (!content) {
      return;
    }
    resetChat(this.chat);
    this.showToolDetails.set(false);
    void sendMessage(this.copilotKit, this.chat, content, {
      preventCaching: this.preventCaching(),
    });
  }

  protected useExamplePrompt(index: number): void {
    const prompt = examplePrompts[index];
    if (!prompt) {
      return;
    }
    this.message.set(prompt);
    this.submit();
  }

  protected reset(): void {
    resetChat(this.chat);
    this.showToolDetails.set(false);
    this.message.set('');
  }

  protected toggleToolDetails(): void {
    this.showToolDetails.update((value) => !value);
  }
}

function toCachingHint(info: BackendInfo | undefined): string {
  if (!info || info.dashboardCaching) {
    return '';
  }
  return `The ${info.name} backend does not implement caching`;
}

function collectToolCalls(messages: readonly Message[]): DashboardToolCall[] {
  const resolved = new Set<string>();
  for (const message of messages) {
    if (message.role === 'tool') {
      resolved.add(message.toolCallId);
    }
  }

  const calls: DashboardToolCall[] = [];
  for (const message of messages) {
    if (message.role !== 'assistant' || !message.toolCalls) {
      continue;
    }
    for (const toolCall of message.toolCalls) {
      const args = parseToolArguments(toolCall.function.arguments);
      calls.push({
        id: toolCall.id,
        name: toolCall.function.name,
        argsText: formatToolArgs(args),
        status: resolved.has(toolCall.id) ? 'complete' : 'pending',
      });
    }
  }
  return calls;
}

function deriveCurrentStatus(
  toolCalls: readonly DashboardToolCall[],
  isRunning: boolean,
): string {
  for (let i = toolCalls.length - 1; i >= 0; i -= 1) {
    const toolCall = toolCalls[i];
    if (toolCall.status === 'pending' && toolCall.name) {
      return `Running tool: ${toolCall.name}`;
    }
  }
  return isRunning ? 'Thinking' : 'Ready';
}

function parseToolArguments(args: string): unknown {
  try {
    return JSON.parse(args);
  } catch {
    return args;
  }
}

function formatToolArgs(args: unknown): string {
  if (args === undefined || args === null) {
    return '';
  }
  if (typeof args === 'string') {
    return args;
  }
  try {
    return JSON.stringify(args, null, 2);
  } catch {
    return String(args);
  }
}
