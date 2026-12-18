import {
  type AbstractAgent,
  type BaseEvent,
  EventType,
  Middleware,
  type MiddlewareFunction,
  type RunAgentInput,
} from '@ag-ui/client';
import { type Message } from '@ag-ui/core';
import { A2UI_ACTIVITY_TYPE } from '@standard_ui/ag-ui';
import { filter, map, type Observable, tap } from 'rxjs';

function isProxiedMcpRequest(input: RunAgentInput): boolean {
  return Boolean(
    (input.forwardedProps as { __proxiedMCPRequest?: unknown } | undefined)
      ?.__proxiedMCPRequest,
  );
}

export function selectUnsentMessages(
  messages: readonly Message[],
  sentMessageIds: ReadonlySet<string>,
): Message[] {
  const unsent = messages.filter((message) => !sentMessageIds.has(message.id));
  const unsentToolCallIds = new Set(
    unsent
      .filter((message) => message.role === 'tool')
      .map((message) => message.toolCallId),
  );
  if (unsentToolCallIds.size === 0) {
    return unsent;
  }

  const keep = new Set<Message>(unsent);
  for (const message of messages) {
    if (
      message.role === 'assistant' &&
      (message.toolCalls ?? []).some((toolCall) =>
        unsentToolCallIds.has(toolCall.id),
      )
    ) {
      keep.add(message);
    }
  }
  return messages.filter((message) => keep.has(message));
}

export class SentFilterMiddleware extends Middleware {
  private readonly sentMessageIds = new Set<string>();

  override run(
    input: RunAgentInput,
    next: AbstractAgent,
  ): Observable<BaseEvent> {
    if (isProxiedMcpRequest(input)) {
      return next.run(input);
    }

    const messages = selectUnsentMessages(input.messages, this.sentMessageIds);
    this.markSent(input.messages);

    return this.runNextWithState({ ...input, messages }, next).pipe(
      tap(({ event, messages: applied }) => {
        if (event.type === EventType.RUN_FINISHED) {
          this.markSent(applied);
        }
      }),
      map(({ event }) => event),
    );
  }

  clear(): void {
    this.sentMessageIds.clear();
  }

  markSent(messages: readonly { id: string }[]): void {
    for (const message of messages) {
      this.sentMessageIds.add(message.id);
    }
  }
}

export const developerMessagesAsUser: MiddlewareFunction = (input, next) => {
  const messages = input.messages.map((message) => {
    return message.role === 'developer'
      ? { ...message, role: 'user' as const }
      : message;
  });
  return next.run({ ...input, messages });
};

// StandardUIMiddleware adds its own activities but keeps the A2UI ones.
// Nothing renders the originals, so keep them out of the chat history.
export const hideA2uiActivities: MiddlewareFunction = (input, next) => {
  const events = next.run(input);
  return events.pipe(
    filter((event) => event['activityType'] !== A2UI_ACTIVITY_TYPE),
  );
};

// CopilotKit sends its whole catalog (about 100 kB) with each request.
// The server has its own catalog and does not need it.
export const omitCatalog: MiddlewareFunction = (input, next) => {
  const forwardedProps = { ...input.forwardedProps };
  delete forwardedProps['copilotkit'];
  return next.run({ ...input, forwardedProps });
};

const sentFilters = new WeakMap<AbstractAgent, SentFilterMiddleware>();

export function attachSentFilter(agent: AbstractAgent): void {
  const middleware = new SentFilterMiddleware();
  sentFilters.set(agent, middleware);
  agent.use(middleware);
}

export function clearSentHistory(agent: AbstractAgent): void {
  sentFilters.get(agent)?.clear();
}
