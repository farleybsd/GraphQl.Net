import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PowerLevelBarComponent } from '@shared/hero/components/power-level-bar/power-level-bar.component';
import { BadgeComponent } from '@shared/ui/components/badge/badge.component';
import { EmptyStateComponent } from '@shared/ui/components/empty-state/empty-state.component';
import { TopHero } from '../../services/dashboard.service';

/** Tabela "Recent Orders" do TailAdmin adaptada para os heróis mais fortes. */
@Component({
  selector: 'app-top-heroes',
  imports: [RouterLink, PowerLevelBarComponent, BadgeComponent, EmptyStateComponent],
  template: `
    <div class="card overflow-hidden px-4 pt-4 pb-3 sm:px-6">
      <div class="mb-4 flex items-center justify-between gap-2">
        <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">Heróis mais poderosos</h3>
        <a routerLink="/heroes" class="btn btn-outline px-4 py-2.5 text-theme-sm">Ver todos</a>
      </div>

      @if (heroes().length) {
        <div class="max-w-full overflow-x-auto">
          <table class="min-w-full">
            <thead class="border-y border-gray-100 dark:border-gray-800">
              <tr>
                <th class="py-3 text-left text-theme-xs font-medium text-gray-500 dark:text-gray-400">Herói</th>
                <th class="py-3 text-left text-theme-xs font-medium text-gray-500 dark:text-gray-400">Equipe</th>
                <th class="w-48 py-3 text-left text-theme-xs font-medium text-gray-500 dark:text-gray-400">Poder</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
              @for (hero of heroes(); track hero.id) {
                <tr>
                  <td class="py-3">
                    <p class="text-theme-sm font-medium text-gray-800 dark:text-white/90">{{ hero.alias }}</p>
                    <span class="text-theme-xs text-gray-500 dark:text-gray-400">{{ hero.name }}</span>
                  </td>
                  <td class="py-3">
                    @if (hero.team; as team) {
                      <a [routerLink]="['/teams', team.id]"><app-badge color="primary">{{ team.name }}</app-badge></a>
                    } @else {
                      <app-badge color="light">Sem equipe</app-badge>
                    }
                  </td>
                  <td class="py-3"><app-power-level-bar [value]="hero.powerLevel" /></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <app-empty-state icon="bolt" title="Nenhum herói cadastrado" />
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopHeroesComponent {
  heroes = input.required<TopHero[]>();
}
