import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { form, FormField, maxLength, required, submit } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { FeedbackService } from '@shared/feedback/services/feedback.service';
import { TEAM_NAME_MAX_LENGTH } from '@shared/team/interfaces/team';
import { TeamsService } from '@shared/team/services/teams.service';
import { PageHeaderComponent } from '@shared/ui/components/page-header/page-header.component';

@Component({
  selector: 'app-team-create',
  imports: [RouterLink, FormField, MatFormFieldModule, MatInputModule, MatProgressSpinnerModule, PageHeaderComponent],
  template: `
    <app-page-header
      title="Nova equipe"
      subtitle="Mutation createTeam"
      [breadcrumbs]="[{ label: 'Equipes', url: '/teams' }, { label: 'Nova' }]"
    />

    <form novalidate class="card max-w-2xl" (submit)="save($event)">
      <div class="border-b border-gray-100 px-6 py-5 dark:border-gray-800">
        <h3 class="text-base font-medium text-gray-800 dark:text-white/90">Dados da equipe</h3>
        <p class="text-theme-sm text-gray-500 dark:text-gray-400">
          Toda equipe começa disponível e sem heróis. Adicione heróis na tela de detalhes.
        </p>
      </div>

      <div class="p-6">
        <mat-form-field class="w-full">
          <mat-label>Nome</mat-label>
          <input matInput placeholder="Ex.: Liga da Justiça" [formField]="teamForm.name" />
          <mat-hint align="end">{{ model().name.length }}/{{ maxLength }}</mat-hint>
          @for (error of teamForm.name().errors(); track error.kind) {
            <mat-error>{{ error.message }}</mat-error>
          }
        </mat-form-field>
      </div>

      <div class="flex justify-end gap-3 border-t border-gray-100 px-6 py-4 dark:border-gray-800">
        <a routerLink="/teams" class="btn btn-outline">Cancelar</a>
        <button type="submit" class="btn btn-primary" [disabled]="teamForm().submitting()">
          @if (teamForm().submitting()) {
            <mat-spinner diameter="18" />
          }
          Criar equipe
        </button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateComponent {
  private readonly teamsService = inject(TeamsService);
  private readonly feedbackService = inject(FeedbackService);
  private readonly router = inject(Router);

  readonly maxLength = TEAM_NAME_MAX_LENGTH;

  readonly model = signal({ name: '' });
  readonly teamForm = form(this.model, (team) => {
    required(team.name, { message: 'O nome é obrigatório' });
    maxLength(team.name, TEAM_NAME_MAX_LENGTH, { message: `Máximo de ${TEAM_NAME_MAX_LENGTH} caracteres` });
  });

  async save(event: Event) {
    event.preventDefault();

    await submit(this.teamForm, {
      action: async () => {
        try {
          const team = await firstValueFrom(this.teamsService.create(this.model().name.trim()));
          this.feedbackService.success(`Equipe ${team.name} criada!`);
          await this.router.navigate(['/teams', team.id]);
        } catch {
          // O GraphQLClient já exibiu o erro.
        }
        return undefined;
      },
    });
  }
}
