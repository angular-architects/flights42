import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RenderToolCalls } from '@copilotkit/angular';

import { ReportingStore } from './reporting-store';

@Component({
  selector: 'app-reporting-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RenderToolCalls],
  templateUrl: './reporting-page.html',
  styleUrl: './reporting-page.css',
})
export class ReportingPage {
  private readonly store = inject(ReportingStore);

  protected readonly message = this.store.message;
  protected readonly isRunning = this.store.isRunning;
  protected readonly currentStatus = this.store.currentStatus;
  protected readonly assistantMessage = this.store.assistantMessage;

  protected readonly messages = this.store.messages;
  protected readonly agentId = this.store.agentId;
  protected readonly chartMessage = this.store.chartMessage;
  protected readonly hasChart = this.store.hasChart;

  protected readonly toolCalls = this.store.toolCalls;
  protected readonly showToolDetails = this.store.showToolDetails;

  protected readonly latestJavaScriptCode = this.store.latestJavaScriptCode;
  protected readonly showCodeDetails = this.store.showCodeDetails;

  protected submit(): void {
    this.store.submit();
  }

  protected useExamplePrompt(index: number): void {
    this.store.useExamplePrompt(index);
  }

  protected toggleToolDetails(): void {
    this.store.toggleToolDetails();
  }

  protected toggleCodeDetails(): void {
    this.store.toggleCodeDetails();
  }
}
