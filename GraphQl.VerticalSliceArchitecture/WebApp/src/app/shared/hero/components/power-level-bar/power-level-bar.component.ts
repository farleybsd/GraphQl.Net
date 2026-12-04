import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Barra de progresso do nível de poder (estilo "Monthly Target" do TailAdmin). */
@Component({
  selector: 'app-power-level-bar',
  template: `
    <div class="flex items-center gap-3">
      <div class="relative h-2 w-full min-w-20 rounded-sm bg-gray-200 dark:bg-gray-800">
        <div class="absolute top-0 left-0 h-full rounded-sm transition-all" [class]="barColor()" [style.width.%]="percent()"></div>
      </div>
      <span class="w-8 text-right text-theme-sm font-medium text-gray-700 dark:text-gray-400">{{ value() }}</span>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PowerLevelBarComponent {
  value = input.required<number>();
  /** Valor que representa 100% da barra. */
  max = input(50);

  percent = computed(() => Math.min(100, Math.round((this.value() / Math.max(1, this.max())) * 100)));

  barColor = computed(() => {
    const percent = this.percent();
    if (percent >= 70) return 'bg-error-500';
    if (percent >= 40) return 'bg-warning-500';
    return 'bg-brand-500';
  });
}
