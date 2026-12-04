import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogTitle,
} from '@angular/material/dialog';
import { DialogData } from '../interfaces/dialog-data';

@Component({
  selector: 'app-confirmation-dialog',
  template: `
    <h2 mat-dialog-title>{{ data().title }}</h2>
    <mat-dialog-content>
      <p class="text-theme-sm text-gray-500 dark:text-gray-400">{{ data().message }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end" class="gap-2">
      <button type="button" class="btn btn-outline" [mat-dialog-close]="false">
        {{ data().noBtnText }}
      </button>
      <button type="button" class="btn btn-primary" [mat-dialog-close]="true" cdkFocusInitial>
        {{ data().yesBtnText }}
      </button>
    </mat-dialog-actions>
  `,
  imports: [MatDialogActions, MatDialogClose, MatDialogTitle, MatDialogContent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmationDialogComponent {
  private readonly dialogData = inject<DialogData>(MAT_DIALOG_DATA);

  readonly data = computed(() => ({
    noBtnText: 'Cancelar',
    yesBtnText: 'Confirmar',
    ...this.dialogData,
  }));
}
