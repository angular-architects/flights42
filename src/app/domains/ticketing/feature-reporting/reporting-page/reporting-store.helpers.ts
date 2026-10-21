import { type Message } from '@copilotkit/angular';

type AssistantMessage = Extract<Message, { role: 'assistant' }>;

export interface ReportingToolCall {
  id: string;
  name: string;
  args: unknown;
  argsText: string;
  status: 'pending' | 'complete';
}

export function getAssistantMessage(messages: readonly Message[]): string {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const message = messages[i];
    if (
      message.role === 'assistant' &&
      typeof message.content === 'string' &&
      message.content.trim().length > 0
    ) {
      return message.content;
    }
  }
  return '';
}

export function getChartMessage(
  messages: readonly Message[],
): AssistantMessage | undefined {
  return messages
    .filter((message) => message.role === 'assistant')
    .filter((message) =>
      message.toolCalls?.some(
        (toolCall) => toolCall.function.name === 'executeJavaScript',
      ),
    )
    .at(-1);
}

export function collectToolCalls(
  messages: readonly Message[],
): ReportingToolCall[] {
  const resolved = new Set<string>();
  for (const message of messages) {
    if (message.role === 'tool') {
      resolved.add(message.toolCallId);
    }
  }

  const calls: ReportingToolCall[] = [];
  for (const message of messages) {
    if (message.role !== 'assistant' || !message.toolCalls) {
      continue;
    }
    for (const toolCall of message.toolCalls) {
      const args = parseToolArguments(toolCall.function.arguments);
      calls.push({
        id: toolCall.id,
        name: toolCall.function.name,
        args,
        argsText: formatToolArgs(args),
        status: resolved.has(toolCall.id) ? 'complete' : 'pending',
      });
    }
  }
  return calls;
}

export function getCurrentStatus(
  toolCalls: readonly ReportingToolCall[],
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

export function getLatestJavaScriptCode(
  toolCalls: readonly ReportingToolCall[],
): string | null {
  for (let i = toolCalls.length - 1; i >= 0; i -= 1) {
    const code = extractJavaScriptCodeFromToolCall(toolCalls[i]);
    if (code) {
      return code;
    }
  }
  return null;
}

function extractJavaScriptCodeFromToolCall(
  toolCall: ReportingToolCall,
): string | null {
  const args = coerceArgsObject(toolCall.args);
  if (!args) {
    return null;
  }
  const code = (args as { code?: unknown }).code;
  if (typeof code === 'string' && code.length > 0) {
    return code;
  }
  return null;
}

function coerceArgsObject(args: unknown): Record<string, unknown> | null {
  if (args && typeof args === 'object') {
    return args as Record<string, unknown>;
  }
  if (typeof args === 'string' && args.trim().length > 0) {
    try {
      const parsed: unknown = JSON.parse(args);
      if (parsed && typeof parsed === 'object') {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return null;
    }
  }
  return null;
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
