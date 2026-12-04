import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PowerLevelFeedStore } from '@shared/hero/stores/power-level-feed.store';
import { SidebarStore } from './stores/sidebar.store';
import { BackdropComponent } from './components/backdrop/backdrop.component';
import { HeaderComponent } from './components/header/header.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, HeaderComponent, SidebarComponent, BackdropComponent],
  templateUrl: './layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Layout {
  private readonly sidebarStore = inject(SidebarStore);

  /** Deslocamento do conteúdo acompanha a largura do sidebar (90px ⇄ 290px) a partir de xl. */
  protected readonly contentClasses = computed(() => {
    const wide = this.sidebarStore.isExpanded() || this.sidebarStore.isHovered();
    return wide ? 'xl:ml-[290px]' : 'xl:ml-[90px]';
  });

  constructor() {
    // Abre a subscription em tempo real assim que o shell da aplicação é carregado.
    inject(PowerLevelFeedStore).start();
  }
}
