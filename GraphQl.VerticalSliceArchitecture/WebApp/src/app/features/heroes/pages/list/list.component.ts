import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Connection, PageCursor, SortDirection } from '@core/graphql/interfaces/connection';
import { Hero, HeroSortField } from '@shared/hero/interfaces/hero';
import { HeroesService } from '@shared/hero/services/heroes.service';
import { PowerLevelFeedStore } from '@shared/hero/stores/power-level-feed.store';
import { debouncedSignal } from '@shared/signals/functions/debounced-signal';
import { CursorPaginationComponent } from '@shared/ui/components/cursor-pagination/cursor-pagination.component';
import { EmptyStateComponent } from '@shared/ui/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '@shared/ui/components/error-state/error-state.component';
import { PageHeaderComponent } from '@shared/ui/components/page-header/page-header.component';
import { SearchInputComponent } from '@shared/ui/components/search-input/search-input.component';
import { HeroesTableComponent } from './components/heroes-table/heroes-table.component';

interface SortOption {
  key: string;
  label: string;
  field: HeroSortField;
  direction: SortDirection;
}

const SORT_OPTIONS: SortOption[] = [
  { key: 'name:ASC', label: 'Nome (A-Z)', field: 'name', direction: 'ASC' },
  { key: 'name:DESC', label: 'Nome (Z-A)', field: 'name', direction: 'DESC' },
  { key: 'alias:ASC', label: 'Alias (A-Z)', field: 'alias', direction: 'ASC' },
  { key: 'powerLevel:DESC', label: 'Mais poderosos', field: 'powerLevel', direction: 'DESC' },
  { key: 'powerLevel:ASC', label: 'Menos poderosos', field: 'powerLevel', direction: 'ASC' },
];

@Component({
  selector: 'app-heroes-list',
  imports: [
    RouterLink,
    MatIconModule,
    MatSelectModule,
    MatProgressBarModule,
    PageHeaderComponent,
    SearchInputComponent,
    HeroesTableComponent,
    CursorPaginationComponent,
    EmptyStateComponent,
    ErrorStateComponent,
  ],
  templateUrl: './list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListComponent {
  private readonly heroesService = inject(HeroesService);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);

  /** Query param `?search=` (busca global do header), via withComponentInputBinding. */
  search = input<string | undefined>();

  readonly sortOptions = SORT_OPTIONS;
  readonly pageSizes = [5, 10, 25, 50];

  readonly searchTerm = linkedSignal(() => this.search() ?? '');
  private readonly debouncedSearch = debouncedSignal(this.searchTerm);
  readonly sort = signal<SortOption>(SORT_OPTIONS[0]);
  readonly pageSize = signal(10);

  /** Volta para a primeira página sempre que busca, ordenação ou tamanho mudam. */
  private readonly pagination = linkedSignal({
    source: () => ({ search: this.debouncedSearch(), sort: this.sort(), pageSize: this.pageSize() }),
    computation: () => ({ cursor: {} as PageCursor, page: 1 }),
  });

  readonly resourceRef = this.heroesService.getAllWithResource(() => ({
    search: this.debouncedSearch(),
    sortField: this.sort().field,
    sortDirection: this.sort().direction,
    pageSize: this.pageSize(),
    ...this.pagination().cursor,
  }));

  /** Mantém a página anterior visível enquanto a próxima carrega (sem "piscar" a tabela). */
  private readonly connection = linkedSignal<{ value: Connection<Hero>; loading: boolean }, Connection<Hero>>({
    source: () => ({ value: this.resourceRef.value(), loading: this.resourceRef.isLoading() }),
    computation: (source, previous) => (source.loading && previous ? previous.value : source.value),
  });

  readonly heroes = computed(() => this.connection().nodes);
  readonly pageInfo = computed(() => this.connection().pageInfo);
  readonly totalCount = computed(() => this.connection().totalCount);
  readonly page = computed(() => this.pagination().page);
  readonly isLoading = computed(() => this.resourceRef.isLoading());

  constructor() {
    inject(PowerLevelFeedStore)
      .updates$.pipe(takeUntilDestroyed())
      .subscribe(() => this.resourceRef.reload());
  }

  changeSort(key: string) {
    this.sort.set(SORT_OPTIONS.find((option) => option.key === key) ?? SORT_OPTIONS[0]);
  }

  nextPage() {
    this.pagination.update(({ page }) => ({ cursor: { after: this.pageInfo().endCursor }, page: page + 1 }));
  }

  previousPage() {
    this.pagination.update(({ page }) => ({ cursor: { before: this.pageInfo().startCursor }, page: page - 1 }));
  }

  edit(hero: Hero) {
    this.router.navigate([hero.id, 'edit'], { relativeTo: this.activatedRoute });
  }
}
