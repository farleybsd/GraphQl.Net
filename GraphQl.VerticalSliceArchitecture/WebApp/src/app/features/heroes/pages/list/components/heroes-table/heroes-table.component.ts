import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { PowerLevelBarComponent } from '@shared/hero/components/power-level-bar/power-level-bar.component';
import { Hero } from '@shared/hero/interfaces/hero';
import { BadgeComponent } from '@shared/ui/components/badge/badge.component';

/** Componente "dumb": recebe os heróis e emite a intenção de editar. */
@Component({
  selector: 'app-heroes-table',
  imports: [RouterLink, MatIconModule, MatTooltipModule, PowerLevelBarComponent, BadgeComponent],
  templateUrl: './heroes-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroesTableComponent {
  heroes = input.required<Hero[]>();
  edit = output<Hero>();
}
