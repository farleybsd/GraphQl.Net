import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { SidebarStore } from '@core/layout/stores/sidebar.store';
import { SidebarItemsComponent } from './components/sidebar-items/sidebar-items.component';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, MatIconModule, SidebarItemsComponent],
  templateUrl: './sidebar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  protected readonly sidebarStore = inject(SidebarStore);

  protected readonly wide = this.sidebarStore.isWide;

  protected readonly asideClasses = computed(() =>
    [
      this.wide() ? 'w-[290px]' : 'w-[90px]',
      this.sidebarStore.isMobileOpen() ? 'translate-x-0' : '-translate-x-full',
      'xl:translate-x-0',
    ].join(' '),
  );

  onMouseEnter() {
    if (!this.sidebarStore.isExpanded()) {
      this.sidebarStore.setHovered(true);
    }
  }

  onMouseLeave() {
    this.sidebarStore.setHovered(false);
  }
}
