import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { PowerLevelFeedStore } from '@shared/hero/stores/power-level-feed.store';
import { ErrorStateComponent } from '@shared/ui/components/error-state/error-state.component';
import { PageHeaderComponent } from '@shared/ui/components/page-header/page-header.component';
import { LiveFeedComponent } from './components/live-feed/live-feed.component';
import { Metric, MetricCardComponent } from './components/metric-card/metric-card.component';
import { TeamsOverviewComponent } from './components/teams-overview/teams-overview.component';
import { TopHeroesComponent } from './components/top-heroes/top-heroes.component';
import { DashboardService } from './services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  imports: [
    PageHeaderComponent,
    MetricCardComponent,
    TopHeroesComponent,
    TeamsOverviewComponent,
    LiveFeedComponent,
    ErrorStateComponent,
    MatProgressBarModule,
  ],
  templateUrl: './dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  private readonly dashboardService = inject(DashboardService);
  protected readonly feedStore = inject(PowerLevelFeedStore);

  readonly resourceRef = this.dashboardService.getSummaryWithResource();

  readonly summary = computed(() => this.resourceRef.value());
  readonly isLoading = computed(() => this.resourceRef.isLoading());
  readonly isFirstLoad = computed(() => this.isLoading() && !this.resourceRef.hasValue());

  readonly metrics = computed<Metric[]>(() => {
    const summary = this.summary();
    return [
      {
        label: 'Heróis',
        value: summary.heroes.totalCount,
        icon: 'bolt',
        accent: 'bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400',
      },
      {
        label: 'Equipes',
        value: summary.teams.totalCount,
        icon: 'groups',
        accent: 'bg-blue-light-50 text-blue-light-500 dark:bg-blue-light-500/15',
      },
      {
        label: 'Disponíveis',
        value: summary.available.totalCount,
        icon: 'verified',
        accent: 'bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500',
      },
      {
        label: 'Em missão',
        value: summary.onMission.totalCount,
        icon: 'rocket_launch',
        accent: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-orange-400',
      },
    ];
  });

  constructor() {
    // Cada evento da subscription muda o ranking e o poder das equipes: recarrega o resumo.
    this.feedStore.updates$.pipe(takeUntilDestroyed()).subscribe(() => this.resourceRef.reload());
  }
}
