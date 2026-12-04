import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { PowerLevelBarComponent } from '@shared/hero/components/power-level-bar/power-level-bar.component';
import { TeamHero } from '@shared/team/interfaces/team';
import { EmptyStateComponent } from '@shared/ui/components/empty-state/empty-state.component';

@Component({
  selector: 'app-team-heroes',
  imports: [RouterLink, MatIconModule, MatTooltipModule, PowerLevelBarComponent, EmptyStateComponent],
  template: `
    <div class="card overflow-hidden">
      <div class="flex items-center justify-between border-b border-gray-100 px-6 py-5 dark:border-gray-800">
        <div>
          <h3 class="text-base font-medium text-gray-800 dark:text-white/90">Heróis</h3>
          <p class="text-theme-sm text-gray-500 dark:text-gray-400">{{ heroes().length }} na equipe</p>
        </div>
        <button type="button" class="btn btn-outline" [disabled]="disabled()" (click)="add.emit()">
          <mat-icon class="!h-5 !w-5 !text-[20px]">person_add</mat-icon>
          Adicionar herói
        </button>
      </div>

      @if (heroes().length) {
        <div class="max-w-full overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-100 dark:border-white/[0.05]">
                <th class="px-6 py-3 text-left text-theme-xs font-medium text-gray-500 dark:text-gray-400">Herói</th>
                <th class="w-56 px-6 py-3 text-left text-theme-xs font-medium text-gray-500 dark:text-gray-400">Nível de poder</th>
                <th class="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 dark:divide-white/[0.05]">
              @for (hero of heroes(); track hero.id) {
                <tr>
                  <td class="px-6 py-3">
                    <span class="block text-theme-sm font-medium text-gray-800 dark:text-white/90">{{ hero.alias }}</span>
                    <span class="block text-theme-xs text-gray-500 dark:text-gray-400">{{ hero.name }}</span>
                  </td>
                  <td class="px-6 py-3"><app-power-level-bar [value]="hero.powerLevel" /></td>
                  <td class="px-6 py-3 text-right">
                    <a class="icon-btn" matTooltip="Editar herói" [routerLink]="['/heroes', hero.id, 'edit']">
                      <mat-icon>edit</mat-icon>
                    </a>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <app-empty-state icon="person_add" title="Equipe sem heróis" message="Uma equipe precisa de ao menos um herói para executar missões." />
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamHeroesComponent {
  heroes = input.required<TeamHero[]>();
  disabled = input(false);
  add = output<void>();
}
