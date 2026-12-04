import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Hero } from '@shared/hero/interfaces/hero';
import { HeroesService } from '@shared/hero/services/heroes.service';
import { debouncedSignal } from '@shared/signals/functions/debounced-signal';
import { BadgeComponent } from '@shared/ui/components/badge/badge.component';
import { EmptyStateComponent } from '@shared/ui/components/empty-state/empty-state.component';
import { SearchInputComponent } from '@shared/ui/components/search-input/search-input.component';

export interface AddHeroDialogData {
  teamId: string;
  teamName: string;
  currentHeroIds: string[];
}

/** Seleciona um herói para a mutation addHeroToTeam. Fecha com o id do herói escolhido. */
@Component({
  selector: 'app-add-hero-dialog',
  imports: [
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose,
    MatIconModule,
    MatProgressBarModule,
    SearchInputComponent,
    BadgeComponent,
    EmptyStateComponent,
  ],
  template: `
    <h2 mat-dialog-title>Adicionar herói a {{ data.teamName }}</h2>

    <mat-dialog-content>
      <app-search-input class="mb-3 block" placeholder="Buscar herói..." [(value)]="searchTerm" />

      @if (resourceRef.isLoading()) {
        <mat-progress-bar mode="indeterminate" class="mb-2" />
      }

      <ul class="custom-scrollbar flex max-h-80 flex-col gap-2 overflow-y-auto pr-1">
        @for (hero of heroes(); track hero.id) {
          <li>
            <button
              type="button"
              class="flex w-full items-center gap-3 rounded-lg border p-3 text-left transition"
              [class]="selectedId() === hero.id
                ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/15'
                : 'border-gray-200 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-white/[0.03]'"
              (click)="selectedId.set(hero.id)"
            >
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 font-semibold text-brand-500 dark:bg-brand-500/15 dark:text-brand-400">
                {{ hero.alias.charAt(0).toUpperCase() }}
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-theme-sm font-medium text-gray-800 dark:text-white/90">{{ hero.alias }}</span>
                <span class="block truncate text-theme-xs text-gray-500 dark:text-gray-400">
                  {{ hero.name }}
                  @if (hero.team) {
                    · atualmente em {{ hero.team.name }}
                  }
                </span>
              </span>
              <app-badge color="warning">⚡ {{ hero.powerLevel }}</app-badge>
            </button>
          </li>
        } @empty {
          @if (!resourceRef.isLoading()) {
            <app-empty-state icon="person_search" title="Nenhum herói disponível" />
          }
        }
      </ul>
    </mat-dialog-content>

    <mat-dialog-actions align="end" class="gap-2">
      <button type="button" class="btn btn-outline" [mat-dialog-close]="undefined">Cancelar</button>
      <button type="button" class="btn btn-primary" [disabled]="!selectedId()" [mat-dialog-close]="selectedId()">
        Adicionar
      </button>
    </mat-dialog-actions>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddHeroDialogComponent {
  protected readonly data = inject<AddHeroDialogData>(MAT_DIALOG_DATA);
  private readonly heroesService = inject(HeroesService);

  readonly searchTerm = signal('');
  private readonly debouncedSearch = debouncedSignal(this.searchTerm);
  readonly selectedId = signal<string | null>(null);

  readonly resourceRef = this.heroesService.getAllWithResource(() => ({
    search: this.debouncedSearch(),
    sortField: 'alias',
    sortDirection: 'ASC',
    pageSize: 50,
  }));

  /** Remove quem já está na equipe. */
  readonly heroes = computed<Hero[]>(() =>
    this.resourceRef.value().nodes.filter((hero) => !this.data.currentHeroIds.includes(hero.id)),
  );
}
