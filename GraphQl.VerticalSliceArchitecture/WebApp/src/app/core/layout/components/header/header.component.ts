import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { MobileLayoutService } from '@core/layout/services/mobile-layout.service';
import { SidebarStore } from '@core/layout/stores/sidebar.store';
import { RealtimeStatusComponent } from './components/realtime-status/realtime-status.component';
import { ThemeToggleComponent } from './components/theme-toggle/theme-toggle.component';

@Component({
  selector: 'app-header',
  imports: [FormsModule, RouterLink, MatIconModule, ThemeToggleComponent, RealtimeStatusComponent],
  templateUrl: './header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'onKeydown($event)',
  },
})
export class HeaderComponent {
  private readonly router = inject(Router);
  private readonly mobileLayoutService = inject(MobileLayoutService);
  protected readonly sidebarStore = inject(SidebarStore);

  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  readonly isApplicationMenuOpen = signal(false);
  readonly searchTerm = signal('');

  toggleSidebar() {
    if (this.mobileLayoutService.isMobile()) {
      this.sidebarStore.toggleMobileOpen();
    } else {
      this.sidebarStore.toggleExpanded();
    }
  }

  toggleApplicationMenu() {
    this.isApplicationMenuOpen.update((open) => !open);
  }

  /** Busca global: abre a lista de heróis filtrada (?search=). */
  search(event: Event) {
    event.preventDefault();
    this.router.navigate(['/heroes'], { queryParams: { search: this.searchTerm().trim() || null } });
    this.searchTerm.set('');
  }

  onKeydown(event: KeyboardEvent) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.searchInput()?.nativeElement.focus();
    }
  }
}
