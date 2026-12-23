import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { ConfigService } from './config-service';

export interface BackendInfo {
  readonly name: string;
  readonly dashboardCaching: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class BackendInfoService {
  private readonly http = inject(HttpClient);
  private readonly configService = inject(ConfigService);

  private readonly _info = signal<BackendInfo | undefined>(undefined);
  readonly info = this._info.asReadonly();

  async load(): Promise<void> {
    const url = `${this.configService.aiServerUrl}/info`;
    try {
      const info = await firstValueFrom(this.http.get<BackendInfo>(url));
      this._info.set(info);
      console.info(`AI backend: ${info.name}`);
    } catch (error) {
      console.warn('AI backend info not available', error);
    }
  }
}
