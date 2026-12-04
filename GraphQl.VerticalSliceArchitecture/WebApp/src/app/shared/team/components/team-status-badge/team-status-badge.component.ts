import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { BadgeComponent } from '@shared/ui/components/badge/badge.component';
import { MissionStatus, TeamStatus } from '../../interfaces/team';

const LABELS: Record<TeamStatus | MissionStatus, string> = {
  AVAILABLE: 'Disponível',
  ON_MISSION: 'Em missão',
  IN_PROGRESS: 'Em andamento',
  COMPLETE: 'Concluída',
};

/** Badge para TeamStatus e MissionStatus. */
@Component({
  selector: 'app-team-status-badge',
  imports: [BadgeComponent],
  template: `<app-badge [color]="color()">{{ label() }}</app-badge>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamStatusBadgeComponent {
  status = input.required<TeamStatus | MissionStatus>();

  label = computed(() => LABELS[this.status()]);
  color = computed(() => {
    switch (this.status()) {
      case 'AVAILABLE':
      case 'COMPLETE':
        return 'success';
      case 'ON_MISSION':
        return 'warning';
      default:
        return 'info';
    }
  });
}
