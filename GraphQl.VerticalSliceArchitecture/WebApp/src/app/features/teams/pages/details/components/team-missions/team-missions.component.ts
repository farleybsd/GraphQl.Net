import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { TeamStatusBadgeComponent } from '@shared/team/components/team-status-badge/team-status-badge.component';
import { Mission } from '@shared/team/interfaces/team';
import { EmptyStateComponent } from '@shared/ui/components/empty-state/empty-state.component';

/** Linha do tempo das missões (estilo "Order History" do TailAdmin). */
@Component({
  selector: 'app-team-missions',
  imports: [DatePipe, MatIconModule, TeamStatusBadgeComponent, EmptyStateComponent],
  template: `
    <div class="card h-full">
      <div class="border-b border-gray-100 px-6 py-5 dark:border-gray-800">
        <h3 class="text-base font-medium text-gray-800 dark:text-white/90">Histórico de missões</h3>
      </div>

      @if (sorted().length) {
        <ol class="relative flex flex-col gap-6 p-6">
          @for (mission of sorted(); track mission.id; let last = $last) {
            <li class="relative flex gap-4">
              @if (!last) {
                <span class="absolute top-10 left-5 h-[calc(100%-16px)] w-px bg-gray-200 dark:bg-gray-800"></span>
              }
              <span
                class="z-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                [class]="mission.status === 'COMPLETE'
                  ? 'bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500'
                  : 'bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-orange-400'"
              >
                <mat-icon>{{ mission.status === 'COMPLETE' ? 'task_alt' : 'rocket_launch' }}</mat-icon>
              </span>
              <div class="min-w-0 flex-1">
                <div class="mb-1 flex flex-wrap items-center gap-2">
                  <app-team-status-badge [status]="mission.status" />
                  <span class="text-theme-xs text-gray-500 dark:text-gray-400">
                    {{ mission.createdAt | date: 'dd/MM/yyyy HH:mm' }}
                    @if (mission.status === 'COMPLETE' && mission.updatedAt) {
                      → {{ mission.updatedAt | date: 'dd/MM/yyyy HH:mm' }}
                    }
                  </span>
                </div>
                <p class="text-theme-sm break-words text-gray-700 dark:text-gray-300">{{ mission.description }}</p>
              </div>
            </li>
          }
        </ol>
      } @else {
        <app-empty-state icon="flag" title="Nenhuma missão ainda" />
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamMissionsComponent {
  missions = input.required<Mission[]>();

  sorted = computed(() =>
    [...this.missions()].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
  );
}
