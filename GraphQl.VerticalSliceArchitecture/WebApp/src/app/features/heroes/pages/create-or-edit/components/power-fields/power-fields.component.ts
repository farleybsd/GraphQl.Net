import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Power } from '@shared/hero/interfaces/hero';

/** Uma linha do array `powers`: recebe o FieldTree do item vindo do form pai. */
@Component({
  selector: 'app-power-fields',
  imports: [FormField, MatFormFieldModule, MatInputModule, MatIconModule, MatTooltipModule],
  template: `
    <div class="flex items-start gap-3">
      <span class="mt-4 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-theme-xs font-semibold text-brand-500 dark:bg-brand-500/15 dark:text-brand-400">
        {{ index() + 1 }}
      </span>

      <mat-form-field class="flex-1">
        <mat-label>Poder</mat-label>
        <input matInput placeholder="Ex.: Voo, Super força" [formField]="power().name" />
        @for (error of power().name().errors(); track error.kind) {
          <mat-error>{{ error.message }}</mat-error>
        }
      </mat-form-field>

      <mat-form-field class="w-32">
        <mat-label>Nível (1-10)</mat-label>
        <input matInput type="number" [formField]="power().powerLevel" />
        @for (error of power().powerLevel().errors(); track error.kind) {
          <mat-error>{{ error.message }}</mat-error>
        }
      </mat-form-field>

      <button type="button" class="icon-btn mt-2.5 hover:!text-error-500" matTooltip="Remover poder" (click)="remove.emit()">
        <mat-icon>delete</mat-icon>
      </button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PowerFieldsComponent {
  power = input.required<FieldTree<Power>>();
  index = input.required<number>();
  remove = output<void>();
}
