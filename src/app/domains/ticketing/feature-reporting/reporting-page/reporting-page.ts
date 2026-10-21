import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RenderToolCalls } from '@copilotkit/angular';
import { Chart } from 'chart.js/auto';

import { CHART_COLORS } from '../chart/chart-colors';
import { DataItem } from '../chart/data-item';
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

  protected readonly chart = this.store.chart;
  protected readonly hasChart = this.store.hasChart;

  protected readonly toolCalls = this.store.toolCalls;
  protected readonly showToolDetails = this.store.showToolDetails;

  protected readonly latestJavaScriptCode = this.store.latestJavaScriptCode;
  protected readonly showCodeDetails = this.store.showCodeDetails;

  protected readonly canvas =
    viewChild<ElementRef<HTMLCanvasElement>>('chartCanvas');

  constructor() {
    afterRenderEffect((onCleanup) => {
      const data = this.chart().data;
      const canvasElm = this.canvas();
      const canvas = canvasElm?.nativeElement;

      if (canvas && data.length > 0) {
        const chart = renderChart(data, canvas);
        onCleanup(() => {
          chart.destroy();
        });
      }
    });
  }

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

function renderChart(data: DataItem[], canvas: HTMLCanvasElement): Chart {
  const chart = new Chart(canvas, {
    type: 'bar',
    options: {
      responsive: true,
      indexAxis: 'y',
      plugins: {
        legend: {
          display: false,
        },
      },
    },
    data: {
      labels: data.map((item) => item.name),
      datasets: [
        {
          backgroundColor: CHART_COLORS,
          data: data.map((item) => item.value),
        },
      ],
    },
  });
  chart.render();
  return chart;
}
