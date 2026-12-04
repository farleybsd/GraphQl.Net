import { computed, Injectable, signal } from '@angular/core';

interface SidebarState {
  expanded: boolean;
  mobileOpen: boolean;
  hovered: boolean;
}

/** Estado do sidebar do TailAdmin (antes BehaviorSubjects, aqui signals). */
@Injectable({
  providedIn: 'root',
})
export class SidebarStore {
  private readonly state = signal<SidebarState>({ expanded: true, mobileOpen: false, hovered: false });

  readonly isExpanded = computed(() => this.state().expanded);
  readonly isMobileOpen = computed(() => this.state().mobileOpen);
  readonly isHovered = computed(() => this.state().hovered);

  /** Sidebar com 290px (mostra textos) — expandido, com hover ou aberto no mobile. */
  readonly isWide = computed(() => {
    const { expanded, hovered, mobileOpen } = this.state();
    return expanded || hovered || mobileOpen;
  });

  toggleExpanded() {
    this.state.update((state) => ({ ...state, expanded: !state.expanded, hovered: false }));
  }

  toggleMobileOpen() {
    this.state.update((state) => ({ ...state, mobileOpen: !state.mobileOpen }));
  }

  closeMobile() {
    this.state.update((state) => ({ ...state, mobileOpen: false }));
  }

  setHovered(hovered: boolean) {
    this.state.update((state) => ({ ...state, hovered }));
  }
}
