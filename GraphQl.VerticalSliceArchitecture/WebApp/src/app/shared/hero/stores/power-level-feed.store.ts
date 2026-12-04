import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { retry, Subject } from 'rxjs';
import { PowerLevelUpdate } from '../interfaces/hero';
import { HeroesService } from '../services/heroes.service';

const MAX_EVENTS = 20;

/**
 * Mantém a subscription `heroPowerLevelUpdated` aberta durante a vida da aplicação e guarda
 * os últimos eventos em um signal. Telas que precisam reagir (dashboard, lista de heróis)
 * usam `updates$` para recarregar seus resources.
 */
@Injectable({
  providedIn: 'root',
})
export class PowerLevelFeedStore {
  private readonly heroesService = inject(HeroesService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly state = signal<PowerLevelUpdate[]>([]);
  private readonly updatesSubject = new Subject<PowerLevelUpdate>();
  private started = false;

  readonly events = computed(() => this.state());
  readonly lastEvent = computed(() => this.state()[0] ?? null);
  readonly updates$ = this.updatesSubject.asObservable();

  start() {
    if (this.started) {
      return;
    }
    this.started = true;

    this.heroesService
      .powerLevelUpdated()
      .pipe(retry({ delay: 5000 }), takeUntilDestroyed(this.destroyRef))
      .subscribe((hero) => {
        const event: PowerLevelUpdate = { ...hero, receivedAt: new Date() };
        this.state.update((events) => [event, ...events].slice(0, MAX_EVENTS));
        this.updatesSubject.next(event);
      });
  }

  clear() {
    this.state.set([]);
  }
}
