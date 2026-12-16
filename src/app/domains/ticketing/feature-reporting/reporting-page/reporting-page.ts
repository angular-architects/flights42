import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Chart } from 'chart.js/auto';

import { CHART_COLORS } from '../chart/chart-colors';
import { DataItem } from '../chart/data-item';
import { ReportingStore } from './reporting-store';

@Component({
  selector: 'app-reporting-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  templateUrl: './reporting-page.html',
  styleUrl: './reporting-page.css',
})
export class ReportingPage {
  protected readonly store = inject(ReportingStore);

  protected readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('chart');

  constructor() {
    afterRenderEffect((onCleanup) => {
      const data = this.store.chart().data;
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
