import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { form, FormField, maxLength, required, submit } from '@angular/forms/signals';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MISSION_DESCRIPTION_MAX_LENGTH } from '@shared/team/interfaces/team';

export interface ExecuteMissionDialogData {
  teamName: string;
}

/** Coleta a descrição da missão (mutation executeMission). Fecha com a descrição. */
@Component({
  selector: 'app-execute-mission-dialog',
  imports: [
    FormField,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose,
    MatFormFieldModule,
    MatInputModule,
  ],
  template: `
    <form novalidate (submit)="confirm($event)">
      <h2 mat-dialog-title>Nova missão para {{ data.teamName }}</h2>

      <mat-dialog-content>
        <p class="mb-4 text-theme-sm text-gray-500 dark:text-gray-400">
          A equipe passa para o status "Em missão" até a missão ser concluída.
        </p>
        <mat-form-field class="w-full">
          <mat-label>Descrição</mat-label>
          <textarea matInput rows="4" placeholder="Ex.: Deter o vilão no centro da cidade" [formField]="missionForm.description"></textarea>
          <mat-hint align="end">{{ model().description.length }}/{{ maxLength }}</mat-hint>
          @for (error of missionForm.description().errors(); track error.kind) {
            <mat-error>{{ error.message }}</mat-error>
          }
        </mat-form-field>
      </mat-dialog-content>

      <mat-dialog-actions align="end" class="gap-2">
        <button type="button" class="btn btn-outline" [mat-dialog-close]="undefined">Cancelar</button>
        <button type="submit" class="btn btn-primary">Iniciar missão</button>
      </mat-dialog-actions>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExecuteMissionDialogComponent {
  protected readonly data = inject<ExecuteMissionDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<ExecuteMissionDialogComponent, string>);

  readonly maxLength = MISSION_DESCRIPTION_MAX_LENGTH;

  readonly model = signal({ description: '' });
  readonly missionForm = form(this.model, (mission) => {
    required(mission.description, { message: 'Descreva a missão' });
    maxLength(mission.description, MISSION_DESCRIPTION_MAX_LENGTH, {
      message: `Máximo de ${MISSION_DESCRIPTION_MAX_LENGTH} caracteres`,
    });
  });

  async confirm(event: Event) {
    event.preventDefault();
    await submit(this.missionForm, {
      action: async () => {
        this.dialogRef.close(this.model().description.trim());
        return undefined;
      },
    });
  }
}
