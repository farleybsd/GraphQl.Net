import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { describeError } from '@core/graphql/errors/graphql-errors';

/** Alerta de erro do TailAdmin (borda + fundo tingido) com botão de tentar novamente. */
@Component({
  selector: 'app-error-state',
  imports: [MatIconModule],
  template: `
    <div class="rounded-xl border border-error-500 bg-error-50 p-4 dark:border-error-500/30 dark:bg-error-500/15">
      <div class="flex items-start gap-3">
        <mat-icon class="shrink-0 text-error-500">error</mat-icon>
        <div class="flex-1">
          <h4 class="mb-1 text-sm font-semibold text-gray-800 dark:text-white/90">Não foi possível carregar os dados</h4>
          <p class="whitespace-pre-line text-sm text-gray-500 dark:text-gray-400">{{ message() }}</p>
        </div>
        <button type="button" class="btn btn-outline" (click)="retry.emit()">Tentar novamente</button>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorStateComponent {
  error = input<unknown>();
  retry = output<void>();

  message = computed(() => {
    const error = this.error();
    // httpResource encapsula a HttpErrorResponse; status 0 = API fora do ar.
    if (error && typeof error === 'object' && 'status' in error && error.status === 0) {
      return 'A API GraphQL não respondeu. Verifique se a WebApi está em execução em http://localhost:5111.';
    }
    return describeError(error);
  });
}
