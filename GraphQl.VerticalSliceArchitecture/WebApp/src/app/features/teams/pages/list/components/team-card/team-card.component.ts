import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { TeamStatusBadgeComponent } from '@shared/team/components/team-status-badge/team-status-badge.component';
import { TeamSummary } from '@shared/team/interfaces/team';

/** Card com ícone no estilo dos "card-with-icon" do TailAdmin. */
@Component({
  selector: 'app-team-card',
  imports: [RouterLink, DatePipe, MatIconModule, TeamStatusBadgeComponent],
  template: `
    <a
      [routerLink]="['/teams', team().id]"
      class="card flex h-full flex-col p-5 transition hover:border-brand-300 hover:shadow-theme-md sm:p-6 dark:hover:border-brand-800"
    >
      <div class="mb-5 flex items-start justify-between gap-3">
        <span class="flex h-14 w-14 items-center justify-center rounded-[10.5px] bg-brand-50 text-brand-500 dark:bg-brand-500/10">
          <mat-icon class="!h-7 !w-7 !text-[28px]">shield</mat-icon>
        </span>
        <app-team-status-badge [status]="team().status" />
      </div>

      <h4 class="mb-1 truncate text-theme-xl font-medium text-gray-800 dark:text-white/90">{{ team().name }}</h4>
      <p class="text-sm text-gray-500 dark:text-gray-400">Criada em {{ team().createdAt | date: 'dd/MM/yyyy' }}</p>

      <div class="mt-auto flex items-end justify-between pt-6">
        <div>
          <span class="text-theme-xs text-gray-500 uppercase dark:text-gray-400">Poder total</span>
          <p class="text-title-sm font-bold text-gray-800 dark:text-white/90">{{ team().totalPowerLevel }}</p>
        </div>
        <span class="inline-flex items-center gap-1 text-sm font-medium text-brand-500">
          Detalhes
          <mat-icon class="!h-4 !w-4 !text-[16px]">arrow_forward</mat-icon>
        </span>
      </div>
    </a>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamCardComponent {
  team = input.required<TeamSummary>();
}
