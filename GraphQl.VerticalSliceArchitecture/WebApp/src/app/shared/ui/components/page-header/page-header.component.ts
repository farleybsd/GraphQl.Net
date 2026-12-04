import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';

export interface Breadcrumb {
  label: string;
  url?: string;
}

/** Título + breadcrumb no estilo do PageBreadcrumb do TailAdmin. Ações vão no ng-content. */
@Component({
  selector: 'app-page-header',
  imports: [RouterLink, NgTemplateOutlet],
  template: `
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-xl font-semibold text-gray-800 dark:text-white/90">{{ title() }}</h2>
        @if (subtitle()) {
          <p class="mt-1 text-theme-sm text-gray-500 dark:text-gray-400">{{ subtitle() }}</p>
        }
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <nav>
          <ol class="flex items-center gap-1.5">
            <li>
              <a class="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400" routerLink="/">
                Início
                <ng-container *ngTemplateOutlet="chevron" />
              </a>
            </li>
            @for (crumb of breadcrumbs(); track crumb.label; let last = $last) {
              <li class="inline-flex items-center gap-1.5 text-sm">
                @if (crumb.url && !last) {
                  <a class="text-gray-500 dark:text-gray-400" [routerLink]="crumb.url">{{ crumb.label }}</a>
                  <ng-container *ngTemplateOutlet="chevron" />
                } @else {
                  <span class="text-gray-800 dark:text-white/90">{{ crumb.label }}</span>
                }
              </li>
            }
          </ol>
        </nav>
        <ng-content />
      </div>
    </div>

    <ng-template #chevron>
      <svg class="stroke-current" width="17" height="16" viewBox="0 0 17 16" fill="none">
        <path d="M6.0765 12.667L10.2432 8.50033L6.0765 4.33366" stroke="" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHeaderComponent {
  title = input.required<string>();
  subtitle = input<string>();
  breadcrumbs = input<Breadcrumb[]>([]);
}
