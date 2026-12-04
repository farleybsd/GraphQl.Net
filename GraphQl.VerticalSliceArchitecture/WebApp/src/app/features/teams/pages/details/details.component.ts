import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { filter, finalize, Observable } from 'rxjs';
import { ConfirmationDialogService } from '@shared/dialog/confirmation/services/confirmation-dialog.service';
import { FeedbackService } from '@shared/feedback/services/feedback.service';
import { PowerLevelFeedStore } from '@shared/hero/stores/power-level-feed.store';
import { TeamStatusBadgeComponent } from '@shared/team/components/team-status-badge/team-status-badge.component';
import { TeamDetail } from '@shared/team/interfaces/team';
import { TeamsService } from '@shared/team/services/teams.service';
import { EmptyStateComponent } from '@shared/ui/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '@shared/ui/components/error-state/error-state.component';
import { PageHeaderComponent } from '@shared/ui/components/page-header/page-header.component';
import {
  AddHeroDialogComponent,
  AddHeroDialogData,
} from './components/add-hero-dialog/add-hero-dialog.component';
import {
  ExecuteMissionDialogComponent,
  ExecuteMissionDialogData,
} from './components/execute-mission-dialog/execute-mission-dialog.component';
import { TeamHeroesComponent } from './components/team-heroes/team-heroes.component';
import { TeamMissionsComponent } from './components/team-missions/team-missions.component';

@Component({
  selector: 'app-team-details',
  imports: [
    RouterLink,
    DatePipe,
    MatIconModule,
    MatProgressBarModule,
    PageHeaderComponent,
    TeamStatusBadgeComponent,
    TeamHeroesComponent,
    TeamMissionsComponent,
    EmptyStateComponent,
    ErrorStateComponent,
  ],
  templateUrl: './details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailsComponent {
  private readonly teamsService = inject(TeamsService);
  private readonly dialog = inject(MatDialog);
  private readonly confirmationDialogService = inject(ConfirmationDialogService);
  private readonly feedbackService = inject(FeedbackService);

  /** Parâmetro :id da rota (withComponentInputBinding). */
  id = input.required<string>();

  readonly resourceRef = this.teamsService.getByIdWithResource(() => this.id());

  readonly team = computed(() => this.resourceRef.value());
  readonly isLoading = computed(() => this.resourceRef.isLoading());
  readonly notFound = computed(() => this.resourceRef.status() === 'resolved' && this.team() === null);
  readonly isBusy = signal(false);

  readonly currentMission = computed(
    () => this.team()?.missions.find((mission) => mission.status === 'IN_PROGRESS') ?? null,
  );
  readonly completedMissions = computed(
    () => this.team()?.missions.filter((mission) => mission.status === 'COMPLETE').length ?? 0,
  );
  readonly canExecuteMission = computed(() => {
    const team = this.team();
    return !!team && team.status === 'AVAILABLE' && team.heroes.length > 0 && !this.isBusy();
  });

  constructor() {
    // Se um herói desta equipe mudar de poder, o poder total da equipe muda junto.
    inject(PowerLevelFeedStore)
      .updates$.pipe(
        filter((event) => !!this.team()?.heroes.some((hero) => hero.id === event.id)),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.resourceRef.reload());
  }

  addHero() {
    const team = this.team();
    if (!team) return;

    this.dialog
      .open<AddHeroDialogComponent, AddHeroDialogData, string | undefined>(AddHeroDialogComponent, {
        width: '520px',
        data: { teamId: team.id, teamName: team.name, currentHeroIds: team.heroes.map((hero) => hero.id) },
      })
      .afterClosed()
      .pipe(filter((heroId): heroId is string => !!heroId))
      .subscribe((heroId) =>
        this.runMutation(this.teamsService.addHero(team.id, heroId), 'Herói adicionado à equipe!'),
      );
  }

  executeMission() {
    const team = this.team();
    if (!team) return;

    this.dialog
      .open<ExecuteMissionDialogComponent, ExecuteMissionDialogData, string | undefined>(
        ExecuteMissionDialogComponent,
        { width: '520px', data: { teamName: team.name } },
      )
      .afterClosed()
      .pipe(filter((description): description is string => !!description))
      .subscribe((description) =>
        this.runMutation(this.teamsService.executeMission(team.id, description), 'Missão iniciada!'),
      );
  }

  completeMission() {
    const team = this.team();
    if (!team) return;

    this.confirmationDialogService
      .open({
        title: 'Concluir missão',
        message: `Marcar a missão atual de ${team.name} como concluída? A equipe volta a ficar disponível.`,
        yesBtnText: 'Concluir',
      })
      .subscribe(() =>
        this.runMutation(this.teamsService.completeMission(team.id), 'Missão concluída!'),
      );
  }

  /** As mutations devolvem a equipe atualizada: basta gravá-la no resource. */
  private runMutation(mutation: Observable<TeamDetail>, successMessage: string) {
    this.isBusy.set(true);
    mutation.pipe(finalize(() => this.isBusy.set(false))).subscribe({
      next: (team) => {
        this.resourceRef.set(team);
        this.feedbackService.success(successMessage);
      },
      error: () => {
        // O GraphQLClient já exibiu o erro (ex.: ConflictError "equipe não disponível").
      },
    });
  }
}
