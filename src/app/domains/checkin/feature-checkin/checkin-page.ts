import { JsonPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { CheckinInfo, initCheckinInfo } from '../data/checkin-info';
import { TicketInfo } from '../data/ticket-info';
import {
  CheckinChatService,
  CheckinExtractionStatus,
} from './checkin-chat-service';
import { CheckinDialogComponent } from './checkin-dialog';
import { checkinSchema } from './checkin-schema';

const statusLines: Record<CheckinExtractionStatus, string> = {
  idle: '',
  uploading: 'Preparing image...',
  analyzing: 'Analyzing document...',
  filled: 'Fields prefilled - please review.',
  error: 'The ticket could not be analyzed.',
};

@Component({
  selector: 'app-checkin-page',
  imports: [FormField, JsonPipe],
  providers: [CheckinChatService],
  templateUrl: './checkin-page.html',
  styleUrl: './checkin-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckinPage {
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);
  private readonly checkinChat = inject(CheckinChatService);

  protected readonly ticketId = input<string>();

  protected readonly documentPreviewUrl = signal<string | undefined>(undefined);
  protected readonly selectedDocumentName = signal('No document selected');

  protected readonly checkinModel = linkedSignal(() =>
    toCheckinInfo(this.checkinChat.extractedTicket(), this.ticketId()),
  );

  protected readonly checkinForm = form(this.checkinModel, checkinSchema);

  protected readonly status = this.checkinChat.status;

  protected readonly statusLine = computed(() =>
    toStatusLine(this.status(), this.checkinChat.errorMessage()),
  );

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.revokeDocumentPreviewUrl();
    });
  }

  protected onTicketFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    this.selectedDocumentName.set(file.name);
    this.setDocumentPreview(file);
    void this.checkinChat.submitTicketImage(file);
    input.value = '';
  }

  protected openDocumentPicker(inputElement: HTMLInputElement): void {
    inputElement.click();
  }

  private setDocumentPreview(file: File): void {
    if (
      typeof URL === 'undefined' ||
      typeof URL.createObjectURL !== 'function'
    ) {
      return;
    }
    this.revokeDocumentPreviewUrl();
    this.documentPreviewUrl.set(URL.createObjectURL(file));
  }

  private revokeDocumentPreviewUrl(): void {
    const currentPreviewUrl = this.documentPreviewUrl();
    if (!currentPreviewUrl || typeof URL === 'undefined') {
      return;
    }
    URL.revokeObjectURL(currentPreviewUrl);
    this.documentPreviewUrl.set(undefined);
  }

  protected navigateToNextFlights(): void {
    this.router.navigateByUrl('/next-flights');
  }

  protected checkin(): void {
    this.dialog.open(CheckinDialogComponent, {
      width: '400px',
    });
  }
}

function toStatusLine(
  status: CheckinExtractionStatus,
  errorMessage: string | undefined,
): string {
  return errorMessage ?? statusLines[status];
}

function toCheckinInfo(
  ticket: TicketInfo,
  ticketId: string | undefined,
): CheckinInfo {
  const passenger = initCheckinInfo.passenger;
  const passport = passenger.passport;
  const found = ticket.passenger;

  return {
    ...initCheckinInfo,
    ticketId: ticket.ticketId || ticketId || initCheckinInfo.ticketId,
    passenger: {
      ...passenger,
      firstName: found?.firstName || passenger.firstName,
      lastName: found?.lastName || passenger.lastName,
      email: found?.email || passenger.email,
      passport: {
        passportNumber:
          found?.passport?.passportNumber || passport.passportNumber,
        issuedOn: found?.passport?.issuedOn || passport.issuedOn,
        validUntil: found?.passport?.validUntil || passport.validUntil,
        issuingAuthority:
          found?.passport?.issuingAuthority || passport.issuingAuthority,
      },
    },
  };
}
