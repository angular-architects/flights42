import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';

import { BackendInfoService } from '../../domains/shared/util-common/backend-info-service';

@Component({
  selector: 'app-home',
  imports: [],
  template: `
    <h1>Welcome!</h1>
    @if (backendName()) {
      <p class="backend">Connected to {{ backendName() }} Backend</p>
    }
  `,
  styles: `
    .backend {
      color: var(--color-label);
      font-size: var(--font-size-sm);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  private readonly backendInfo = inject(BackendInfoService).info;
  protected readonly backendName = computed(() => this.backendInfo()?.name);
}
