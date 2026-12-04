import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ThemeStore } from '@core/layout/stores/theme.store';

@Component({
  selector: 'app-theme-toggle',
  imports: [MatIconModule, MatTooltipModule],
  template: `
    <button
      type="button"
      class="relative flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
      [matTooltip]="themeStore.isDark() ? 'Tema claro' : 'Tema escuro'"
      (click)="themeStore.toggle()"
    >
      <mat-icon>{{ themeStore.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeToggleComponent {
  protected readonly themeStore = inject(ThemeStore);
}
