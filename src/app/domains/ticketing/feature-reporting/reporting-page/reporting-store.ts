import { computed, inject, Injectable, signal } from '@angular/core';
import { CopilotKit } from '@copilotkit/angular';

import {
  reset,
  sendMessage,
} from '../../../shared/util-copilotkit/agent-store-helper';
import { examplePrompts } from './example-prompts';
import { type ReportingChart } from './render-chart.tool';
import { injectReportingAgentStore } from './reporting-agent-store';
import {
  collectToolCalls,
  getAssistantMessage,
  getChartMessage,
  getCurrentStatus,
  getLatestJavaScriptCode,
} from './reporting-store.helpers';

const initChart: ReportingChart = { title: '', data: [] };

@Injectable({ providedIn: 'root' })
export class ReportingStore {
  private readonly copilotKit = inject(CopilotKit);
  private readonly agentStore = injectReportingAgentStore();

  private readonly _chart = signal(initChart);
  private readonly _showToolDetails = signal(false);
  private readonly _showCodeDetails = signal(false);

  readonly message = signal('');

  readonly chart = this._chart.asReadonly();
  readonly showToolDetails = this._showToolDetails.asReadonly();
  readonly showCodeDetails = this._showCodeDetails.asReadonly();

  readonly hasChart = computed(() => this.chart().data.length > 0);
  readonly isRunning = computed(() => this.agentStore().isRunning());
  readonly messages = computed(() => this.agentStore().messages());
  readonly agentId = computed(() => this.agentStore().agent.agentId);

  readonly chartMessage = computed(() => getChartMessage(this.messages()));

  readonly assistantMessage = computed(() =>
    getAssistantMessage(this.agentStore().messages()),
  );

  readonly toolCalls = computed(() =>
    collectToolCalls(this.agentStore().messages()),
  );

  readonly currentStatus = computed(() =>
    getCurrentStatus(this.toolCalls(), this.isRunning()),
  );

  readonly latestJavaScriptCode = computed(() =>
    getLatestJavaScriptCode(this.toolCalls()),
  );

  submit(): void {
    const content = this.message().trim();
    if (!content) {
      return;
    }
    this._chart.set(initChart);
    this._showToolDetails.set(false);
    this._showCodeDetails.set(false);
    reset(this.agentStore);
    void sendMessage(this.copilotKit, this.agentStore, content);
  }

  useExamplePrompt(index: number): void {
    const prompt = examplePrompts[index];
    if (!prompt) {
      return;
    }
    this.message.set(prompt);
    this.submit();
  }

  setChart(chart: ReportingChart): void {
    this._chart.set(chart);
  }

  toggleToolDetails(): void {
    this._showToolDetails.update((value) => !value);
  }

  toggleCodeDetails(): void {
    this._showCodeDetails.update((value) => !value);
  }
}
