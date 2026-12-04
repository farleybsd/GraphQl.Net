import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { Connection, PageCursor } from '@core/graphql/interfaces/connection';
import { PowerLevelFeedStore } from '@shared/hero/stores/power-level-feed.store';
import { debouncedSignal } from '@shared/signals/functions/debounced-signal';
import { TeamStatus, TeamSummary } from '@shared/team/interfaces/team';
import { TeamsService } from '@shared/team/services/teams.service';
import { CursorPaginationComponent } from '@shared/ui/components/cursor-pagination/cursor-pagination.component';
import { EmptyStateComponent } from '@shared/ui/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '@shared/ui/components/error-state/error-state.component';
import { PageHeaderComponent } from '@shared/ui/components/page-header/page-header.component';
import { SearchInputComponent } from '@shared/ui/components/search-input/search-input.component';
import { TeamCardComponent } from './components/team-card/team-card.component';

type StatusFilter = TeamStatus | 'ALL';

const PAGE_SIZE = 9;

@Component({
  selector: 'app-teams-list',
  imports: [
    RouterLink,
    MatIconModule,
    MatButtonToggleModule,
    MatProgressBarModule,
    PageHeaderComponent,
    SearchInputComponent,
    TeamCardComponent,
    CursorPaginationComponent,
    EmptyStateComponent,
    ErrorStateComponent,
  ],
  templateUrl: './list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListComponent {
  private readonly teamsService = inject(TeamsService);

  readonly searchTerm = signal('');
  private readonly debouncedSearch = debouncedSignal(this.searchTerm);
  readonly status = signal<StatusFilter>('ALL');

  private readonly pagination = linkedSignal({
    source: () => ({ search: this.debouncedSearch(), status: this.status() }),
    computation: () => ({ cursor: {} as PageCursor, page: 1 }),
  });

  readonly resourceRef = this.teamsService.getAllWithResource(() => ({
    search: this.debouncedSearch(),
    status: this.status() === 'ALL' ? null : (this.status() as TeamStatus),
    pageSize: PAGE_SIZE,
    ...this.pagination().cursor,
  }));

  private readonly connection = linkedSignal<{ value: Connection<TeamSummary>; loading: boolean }, Connection<TeamSummary>>({
    source: () => ({ value: this.resourceRef.value(), loading: this.resourceRef.isLoading() }),
    computation: (source, previous) => (source.loading && previous ? previous.value : source.value),
  });

  readonly teams = computed(() => this.connection().nodes);
  readonly pageInfo = computed(() => this.connection().pageInfo);
  readonly totalCount = computed(() => this.connection().totalCount);
  readonly page = computed(() => this.pagination().page);
  readonly isLoading = computed(() => this.resourceRef.isLoading());
  readonly hasFilters = computed(() => Boolean(this.searchTerm()) || this.status() !== 'ALL');

  constructor() {
    // O poder total das equipes muda quando o poder de um herói muda.
    inject(PowerLevelFeedStore)
      .updates$.pipe(takeUntilDestroyed())
      .subscribe(() => this.resourceRef.reload());
  }

  nextPage() {
    this.pagination.update(({ page }) => ({ cursor: { after: this.pageInfo().endCursor }, page: page + 1 }));
  }

  previousPage() {
    this.pagination.update(({ page }) => ({ cursor: { before: this.pageInfo().startCursor }, page: page - 1 }));
  }
}
