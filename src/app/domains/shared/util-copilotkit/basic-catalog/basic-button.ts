import { Component, input } from '@angular/core';
import {
  CopilotGenerativeUIButton,
  type GenerativeUIChildren,
  type GenerativeUIInvokeResult,
} from '@copilotkit/angular/generative-ui';

@Component({
  selector: 'app-basic-button',
  imports: [CopilotGenerativeUIButton],
  template: `
    <!-- eslint-disable-next-line @angular-eslint/template/elements-content -->
    <button
      copilotGenerativeUIButton
      [checks]="checks()"
      [child]="child()"
      [onClick]="action()"
      [variant]="variant()"
      [weight]="weight()"></button>
  `,
  styles: `
    :host {
      display: contents;
    }
  `,
})
export class BasicButton {
  readonly child = input.required<GenerativeUIChildren>();
  readonly variant = input<'default' | 'primary' | 'borderless'>();
  readonly checks = input<{ condition?: boolean; message?: string }[]>();
  readonly weight = input<number>();
  readonly action = input<() => Promise<GenerativeUIInvokeResult>>();
}
