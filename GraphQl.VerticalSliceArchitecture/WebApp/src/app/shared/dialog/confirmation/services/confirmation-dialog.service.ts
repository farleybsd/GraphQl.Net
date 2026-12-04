import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { filter } from 'rxjs';
import { ConfirmationDialogComponent } from '../components/confirmation-dialog.component';
import { DialogData } from '../interfaces/dialog-data';

@Injectable({
  providedIn: 'root',
})
export class ConfirmationDialogService {
  private readonly dialog = inject(MatDialog);

  /** Emite apenas quando o usuário confirma. */
  open(data: DialogData) {
    return this.dialog
      .open(ConfirmationDialogComponent, { data, width: '440px' })
      .afterClosed()
      .pipe(filter((response: boolean) => response === true));
  }
}
