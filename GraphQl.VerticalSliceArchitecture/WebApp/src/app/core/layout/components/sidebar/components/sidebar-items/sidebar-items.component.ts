import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SidebarStore } from '@core/layout/stores/sidebar.store';

export interface NavItem {
  label: string;
  icon: string;
  url: string;
  exact?: boolean;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

@Component({
  selector: 'app-sidebar-items',
  imports: [RouterLink, RouterLinkActive, MatIconModule, MatTooltipModule],
  templateUrl: './sidebar-items.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarItemsComponent {
  private readonly sidebarStore = inject(SidebarStore);

  /** Mostra textos (sidebar com 290px). */
  wide = input.required<boolean>();

  sections = signal<NavSection[]>([
    {
      title: 'Menu',
      items: [
        { label: 'Dashboard', icon: 'space_dashboard', url: '/', exact: true },
        { label: 'Heróis', icon: 'bolt', url: '/heroes' },
        { label: 'Equipes', icon: 'groups', url: '/teams' },
      ],
    },
    {
      title: 'Ações rápidas',
      items: [
        { label: 'Novo herói', icon: 'person_add', url: '/heroes/new', exact: true },
        { label: 'Nova equipe', icon: 'group_add', url: '/teams/new', exact: true },
      ],
    },
  ]);

  closeMobile() {
    this.sidebarStore.closeMobile();
  }
}
