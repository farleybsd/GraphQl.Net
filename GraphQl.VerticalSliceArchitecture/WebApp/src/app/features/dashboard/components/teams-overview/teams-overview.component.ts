import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TeamStatusBadgeComponent } from '@shared/team/components/team-status-badge/team-status-badge.component';
import { EmptyStateComponent } from '@shared/ui/components/empty-state/empty-state.component';
import { TopTeam } from '../../services/dashboard.service';

/** Card "Monthly Target" do TailAdmin: prontidão das equipes + ranking por poder total. */
@Component({
  selector: 'app-teams-overview',
  imports: [RouterLink, TeamStatusBadgeComponent, EmptyStateComponent],
  template: `
    <div class="card h-full p-5 sm:p-6">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">Prontidão das equipes</h3>
      <p class="mt-1 text-theme-sm text-gray-500 dark:text-gray-400">Equipes disponíveis para uma nova missão</p>

      <div class="mt-6">
        <div class="mb-2 flex items-end justify-between">
          <span class="text-title-sm font-bold text-gray-800 dark:text-white/90">{{ readiness() }}%</span>
          <span class="text-theme-sm text-gray-500 dark:text-gray-400">{{ available() }} de {{ total() }} disponíveis</span>
        </div>
        <div class="flex h-2.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
          <div class="h-full bg-success-500 transition-all" [style.width.%]="readiness()"></div>
          <div class="h-full bg-warning-500 transition-all" [style.width.%]="onMissionPercent()"></div>
        </div>
        <div class="mt-3 flex gap-5 text-theme-xs text-gray-500 dark:text-gray-400">
          <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-success-500"></span>Disponíveis</span>
          <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-warning-500"></span>Em missão ({{ onMission() }})</span>
        </div>
      </div>

      <h4 class="mt-8 mb-3 text-sm font-semibold text-gray-800 dark:text-white/90">Mais fortes</h4>
      @if (teams().length) {
        <ul class="flex flex-col gap-3">
          @for (team of teams(); track team.id; let i = $index) {
            <li>
              <a [routerLink]="['/teams', team.id]" class="flex items-center gap-3 rounded-lg p-2 hover:bg-gray-50 dark:hover:bg-white/[0.03]">
                <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-theme-sm font-semibold text-brand-500 dark:bg-brand-500/15 dark:text-brand-400">{{ i + 1 }}</span>
                <span class="flex-1 truncate text-theme-sm font-medium text-gray-800 dark:text-white/90">{{ team.name }}</span>
                <app-team-status-badge [status]="team.status" />
                <span class="w-10 text-right text-theme-sm font-semibold text-gray-700 dark:text-gray-300">{{ team.totalPowerLevel }}</span>
              </a>
            </li>
          }
        </ul>
      } @else {
        <app-empty-state icon="groups" title="Nenhuma equipe ainda" />
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamsOverviewComponent {
  teams = input.required<TopTeam[]>();
  total = input.required<number>();
  available = input.required<number>();
  onMission = input.required<number>();

  readiness = computed(() => (this.total() ? Math.round((this.available() / this.total()) * 100) : 0));
  onMissionPercent = computed(() => (this.total() ? Math.round((this.onMission() / this.total()) * 100) : 0));
}
