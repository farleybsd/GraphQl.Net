import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { PageInfo } from '@core/graphql/interfaces/connection';

/** Paginação por cursor (Relay): só existem "anterior" e "próxima". */
@Component({
  selector: 'app-cursor-pagination',
  imports: [MatIconModule],
  template: `
    <div class="flex items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 dark:border-white/[0.05]">
      <p class="text-theme-sm text-gray-500 dark:text-gray-400">
        Página {{ page() }} · {{ totalCount() }} {{ totalCount() === 1 ? 'registro' : 'registros' }}
      </p>
      <div class="flex items-center gap-2">
        <button type="button" class="btn btn-outline px-3 py-2" [disabled]="!pageInfo().hasPreviousPage" (click)="previous.emit()">
          <mat-icon class="!h-5 !w-5 !text-[20px]">chevron_left</mat-icon>
          Anterior
        </button>
        <button type="button" class="btn btn-outline px-3 py-2" [disabled]="!pageInfo().hasNextPage" (click)="next.emit()">
          Próxima
          <mat-icon class="!h-5 !w-5 !text-[20px]">chevron_right</mat-icon>
        </button>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CursorPaginationComponent {
  pageInfo = input.required<PageInfo>();
  totalCount = input.required<number>();
  page = input.required<number>();

  previous = output<void>();
  next = output<void>();
}
