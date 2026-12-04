import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal } from '@angular/core';
import { form, FormField, submit } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { PayloadErrorException } from '@core/graphql/errors/graphql-errors';
import { FeedbackService } from '@shared/feedback/services/feedback.service';
import { PowerLevelBarComponent } from '@shared/hero/components/power-level-bar/power-level-bar.component';
import { Hero, HeroPayload, POWER_LEVEL_MIN } from '@shared/hero/interfaces/hero';
import { HeroesService } from '@shared/hero/services/heroes.service';
import { EmptyStateComponent } from '@shared/ui/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '@shared/ui/components/page-header/page-header.component';
import { PowerFieldsComponent } from './components/power-fields/power-fields.component';
import { heroFormSchema } from './schemas/hero-form.schema';

function toFormModel(hero: Hero | undefined): HeroPayload {
  return {
    name: hero?.name ?? '',
    alias: hero?.alias ?? '',
    powers: hero?.powers.map(({ name, powerLevel }) => ({ name, powerLevel })) ?? [],
  };
}

@Component({
  selector: 'app-hero-create-or-edit',
  imports: [
    RouterLink,
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatProgressSpinnerModule,
    PageHeaderComponent,
    PowerFieldsComponent,
    PowerLevelBarComponent,
    EmptyStateComponent,
  ],
  templateUrl: './create-or-edit.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateOrEditComponent {
  private readonly heroesService = inject(HeroesService);
  private readonly feedbackService = inject(FeedbackService);
  private readonly router = inject(Router);

  /** Preenchido pelo getHeroByIdResolver na rota de edição. */
  hero = input<Hero>();

  readonly isEdit = computed(() => Boolean(this.hero()));
  readonly title = computed(() => (this.isEdit() ? `Editar ${this.hero()?.alias}` : 'Novo herói'));

  /** O modelo do signal form; reinicia quando o herói resolvido muda. */
  readonly model = linkedSignal<HeroPayload>(() => toFormModel(this.hero()));
  readonly heroForm = form(this.model, heroFormSchema);

  /** Mesmo cálculo do domínio: o nível do herói é a soma dos poderes. */
  readonly totalPower = computed(() =>
    this.model().powers.reduce((total, power) => total + (Number(power.powerLevel) || 0), 0),
  );

  addPower() {
    this.model.update((model) => ({
      ...model,
      powers: [...model.powers, { name: '', powerLevel: POWER_LEVEL_MIN }],
    }));
  }

  removePower(index: number) {
    this.model.update((model) => ({
      ...model,
      powers: model.powers.filter((_, position) => position !== index),
    }));
  }

  async save(event: Event) {
    event.preventDefault();

    await submit(this.heroForm, {
      action: async () => {
        const payload: HeroPayload = {
          name: this.model().name.trim(),
          alias: this.model().alias.trim(),
          powers: this.model().powers.map((power) => ({
            name: power.name.trim(),
            powerLevel: Number(power.powerLevel),
          })),
        };

        try {
          const hero = await firstValueFrom(this.persist(payload));
          this.feedbackService.success(
            this.isEdit() ? `${hero.alias} atualizado com sucesso!` : `${hero.alias} criado com sucesso!`,
          );
          await this.router.navigate(['/heroes']);
          return undefined;
        } catch (error) {
          return this.toFieldErrors(error);
        }
      },
    });
  }

  private persist(payload: HeroPayload) {
    const hero = this.hero();
    return hero ? this.heroesService.update(hero.id, payload) : this.heroesService.create(payload);
  }

  /** Leva as falhas do InputValidationError (FluentValidation) para os campos do formulário. */
  private toFieldErrors(error: unknown) {
    if (!(error instanceof PayloadErrorException)) {
      return undefined;
    }

    const fields = { name: this.heroForm.name, alias: this.heroForm.alias } as const;

    return error.failures
      .map((failure) => ({ failure, fieldTree: fields[failure.field.toLowerCase() as keyof typeof fields] }))
      .filter(({ fieldTree }) => fieldTree !== undefined)
      .map(({ failure, fieldTree }) => ({ kind: 'server', message: failure.message, fieldTree }));
  }
}
