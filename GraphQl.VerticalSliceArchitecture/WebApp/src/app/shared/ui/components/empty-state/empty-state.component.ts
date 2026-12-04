import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-empty-state',
  imports: [MatIconModule],
  template: `
    <div class="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      <span class="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-500 dark:bg-white/5 dark:text-gray-400">
        <mat-icon>{{ icon() }}</mat-icon>
      </span>
      <h3 class="text-base font-semibold text-gray-800 dark:text-white/90">{{ title() }}</h3>
      @if (message()) {
        <p class="max-w-sm text-theme-sm text-gray-500 dark:text-gray-400">{{ message() }}</p>
      }
      <ng-content />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyStateComponent {
  icon = input('inbox');
  title = input.required<string>();
  message = input<string>();
}
