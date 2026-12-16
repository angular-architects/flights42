import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { CopilotKit } from '@copilotkit/angular';

import {
  reset,
  sendMessage,
} from '../../shared/util-copilotkit/agent-store-helper';
import { initTicketInfo } from '../data/ticket-info';
import { injectCheckinAgentStore } from './checkin-agent-store';
import { fileToBase64Image } from './file-utils';

export type CheckinExtractionStatus =
  'idle' | 'uploading' | 'analyzing' | 'filled' | 'error';

@Injectable()
export class CheckinChatService {
  private readonly copilotKit = inject(CopilotKit);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _extractedTicket = signal(initTicketInfo);
  private readonly _status = signal<CheckinExtractionStatus>('idle');
  private readonly _errorMessage = signal<string | undefined>(undefined);

  readonly extractedTicket = this._extractedTicket.asReadonly();
  readonly status = this._status.asReadonly();
  readonly errorMessage = this._errorMessage.asReadonly();

  // No memory: every uploaded ticket is a fresh extraction. Server memory is
  // disabled on the agent store so previous threads can't leak into this
  // stateless flow, and the client transcript is reset before each upload.
  readonly chat = injectCheckinAgentStore((ticket) => {
    this._extractedTicket.set(ticket);
    this.setStatus('filled');
  });

  constructor() {
    const agent = this.chat().agent;
    this.destroyRef.onDestroy(() => {
      agent.abortRun();
    });
  }

  /**
   * Reads the file, optionally downscales it to keep the token cost
   * under control, base64-encodes the bytes, and sends it as an
   * AG-UI multimodal user message (`text` + `image` content parts).
   */
  async submitTicketImage(file: File): Promise<void> {
    if (!file.type.startsWith('image/')) {
      this.setStatus('error', 'Please select an image file (PNG or JPEG).');
      return;
    }

    this._extractedTicket.set(initTicketInfo);
    this.setStatus('uploading');

    try {
      const { base64, mimeType } = await fileToBase64Image(file);
      this.setStatus('analyzing');

      reset(this.chat);
      const threadId = this.chat().agent.threadId;

      await sendMessage(this.copilotKit, this.chat, [
        {
          type: 'text',
          text: 'Here is my ticket or ID document. Please extract the relevant fields.',
        },
        {
          type: 'image',
          source: {
            type: 'data',
            value: base64,
            mimeType,
          },
        },
      ]);

      const isCurrentScan = this.chat().agent.threadId === threadId;
      if (isCurrentScan && this._status() === 'analyzing') {
        this.setStatus('error');
      }
    } catch (error) {
      this.setStatus(
        'error',
        error instanceof Error
          ? error.message
          : 'The ticket could not be processed.',
      );
    }
  }

  private setStatus(
    status: CheckinExtractionStatus,
    errorMessage?: string,
  ): void {
    this._status.set(status);
    this._errorMessage.set(errorMessage);
  }
}
