import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

export interface Metric {
  label: string;
  value: number;
  icon: string;
  /** Classes do "quadrado" do ícone. */
  accent: string;
}

/** Card de métrica no estilo do EcommerceMetrics do TailAdmin. */
@Component({
  selector: 'app-metric-card',
  imports: [MatIconModule],
  template: `
    <div class="card p-5 md:p-6">
      <div class="flex h-12 w-12 items-center justify-center rounded-xl" [class]="metric().accent">
        <mat-icon>{{ metric().icon }}</mat-icon>
      </div>
      <div class="mt-5 flex items-end justify-between">
        <div>
          <span class="text-sm text-gray-500 dark:text-gray-400">{{ metric().label }}</span>
          <h4 class="mt-2 text-title-sm font-bold text-gray-800 dark:text-white/90">
            @if (loading()) {
              <span class="inline-block h-8 w-16 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800"></span>
            } @else {
              {{ metric().value }}
            }
          </h4>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MetricCardComponent {
  metric = input.required<Metric>();
  loading = input(false);
}
