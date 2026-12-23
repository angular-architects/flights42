import {
  afterRenderEffect,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';

@Directive({
  selector: '[appSimpleTooltip]',
  host: {
    '(mouseover)': 'setHidden(false)',
    '(mouseout)': 'setHidden(true)',
  },
})
export class SimpleTooltip {
  private readonly host = inject(ElementRef<HTMLElement>);
  private tooltipElement: HTMLElement | null = null;
  private readonly destroyRef = inject(DestroyRef);

  readonly tooltipText = input.required<string>({ alias: 'appSimpleTooltip' });

  constructor() {
    afterRenderEffect(() => {
      const text = this.tooltipText();
      this.initTooltip();
      this.updateText(text);
    });

    this.destroyRef.onDestroy(() => {
      this.removeTooltip();
    });
  }

  setHidden(hidden: boolean): void {
    if (this.tooltipElement) {
      this.tooltipElement.hidden = hidden || !this.tooltipText();
      if (!this.tooltipElement.hidden) {
        this.updatePosition(this.tooltipElement);
      }
    }
  }

  private initTooltip(): void {
    if (this.tooltipElement) {
      return;
    }

    this.tooltipElement = document.createElement('div');
    this.tooltipElement.className = 'tooltip';
    this.tooltipElement.hidden = true;
    document.body.appendChild(this.tooltipElement);
  }

  private updatePosition(tooltipElement: HTMLElement) {
    const rect = this.host.nativeElement.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    const maxCenter = window.innerWidth - tooltipElement.offsetWidth / 2 - 8;
    tooltipElement.style.left = `${Math.min(center, maxCenter)}px`;
    tooltipElement.style.top = `${rect.top - 8}px`;
    tooltipElement.style.transform = 'translate(-50%, -100%)';
  }

  private updateText(tooltipText: string): void {
    if (this.tooltipElement) {
      this.tooltipElement.textContent = tooltipText;
    }
  }

  private removeTooltip() {
    if (this.tooltipElement && this.tooltipElement.parentNode) {
      this.tooltipElement.parentNode.removeChild(this.tooltipElement);
      this.tooltipElement = null;
    }
  }
}
