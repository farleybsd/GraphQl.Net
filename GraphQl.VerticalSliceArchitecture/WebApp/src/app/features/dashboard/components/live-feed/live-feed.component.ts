import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { PowerLevelUpdate } from '@shared/hero/interfaces/hero';
import { EmptyStateComponent } from '@shared/ui/components/empty-state/empty-state.component';

/** Eventos recebidos pela subscription `heroPowerLevelUpdated`. */
@Component({
  selector: 'app-live-feed',
  imports: [DatePipe, MatIconModule, EmptyStateComponent],
  template: `
    <div class="card h-full p-5 sm:p-6">
      <div class="mb-4 flex items-center justify-between">
        <div>
          <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">Ao vivo</h3>
          <p class="mt-1 text-theme-sm text-gray-500 dark:text-gray-400">Mudanças de nível de poder via subscription</p>
        </div>
        @if (events().length) {
          <button type="button" class="icon-btn" title="Limpar" (click)="clear.emit()">
            <mat-icon>delete_sweep</mat-icon>
          </button>
        }
      </div>

      @if (events().length) {
        <ul class="custom-scrollbar flex max-h-[360px] flex-col gap-3 overflow-y-auto pr-1">
          @for (event of events(); track event.receivedAt.getTime() + event.id) {
            <li class="flex items-center gap-3 rounded-lg border border-gray-100 p-3 dark:border-gray-800">
              <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-orange-400">
                <mat-icon>bolt</mat-icon>
              </span>
              <div class="min-w-0 flex-1">
                <p class="truncate text-theme-sm font-medium text-gray-800 dark:text-white/90">{{ event.alias }}</p>
                <span class="text-theme-xs text-gray-500 dark:text-gray-400">{{ event.receivedAt | date: 'HH:mm:ss' }}</span>
              </div>
              <span class="text-theme-sm font-semibold text-gray-800 dark:text-white/90">{{ event.powerLevel }}</span>
            </li>
          }
        </ul>
      } @else {
        <app-empty-state
          icon="sensors"
          title="Aguardando eventos"
          message="Edite os poderes de um herói e a atualização aparecerá aqui em tempo real."
        />
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LiveFeedComponent {
  events = input.required<PowerLevelUpdate[]>();
  clear = output<void>();
}
