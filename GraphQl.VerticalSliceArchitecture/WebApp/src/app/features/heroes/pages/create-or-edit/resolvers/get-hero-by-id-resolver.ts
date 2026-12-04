import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { FeedbackService } from '@shared/feedback/services/feedback.service';
import { Hero } from '@shared/hero/interfaces/hero';
import { HeroesService } from '@shared/hero/services/heroes.service';

export const getHeroByIdResolver: ResolveFn<Hero> = (route) => {
  const heroesService = inject(HeroesService);
  const router = inject(Router);
  const feedbackService = inject(FeedbackService);

  const id = route.paramMap.get('id') as string;

  return heroesService.getById(id).pipe(
    map((hero) => {
      if (hero) {
        return hero;
      }
      feedbackService.error('Herói não encontrado.');
      return new RedirectCommand(router.parseUrl('/heroes'));
    }),
  );
};
