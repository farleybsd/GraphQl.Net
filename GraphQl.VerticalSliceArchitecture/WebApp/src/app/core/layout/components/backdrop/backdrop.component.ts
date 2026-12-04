import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SidebarStore } from '@core/layout/stores/sidebar.store';

@Component({
  selector: 'app-backdrop',
  template: `
    @if (sidebarStore.isMobileOpen()) {
      <div class="fixed inset-0 z-40 bg-gray-900/50 xl:hidden" (click)="sidebarStore.closeMobile()"></div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BackdropComponent {
  protected readonly sidebarStore = inject(SidebarStore);
}
