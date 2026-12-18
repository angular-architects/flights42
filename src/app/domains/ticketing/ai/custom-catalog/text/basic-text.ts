import { Component, input } from '@angular/core';
import { MarkdownComponent } from 'ngx-markdown';

@Component({
  selector: 'app-basic-text',
  imports: [MarkdownComponent],
  template: `
    <markdown [class.caption]="variant() === 'caption'" [data]="text()" />
  `,
  styles: `
    .caption {
      color: var(--color-label);
      font-size: var(--font-size-tiny);
    }
  `,
  host: { '[style.flex-grow]': 'weight()' },
})
export class BasicText {
  readonly text = input.required<string>();
  readonly variant = input<'body' | 'caption'>('body');
  readonly weight = input<number>();
}
