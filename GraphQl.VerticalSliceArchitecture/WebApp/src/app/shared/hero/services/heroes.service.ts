import { inject, Injectable } from '@angular/core';
import { EMPTY, expand, map, Observable, reduce, takeWhile } from 'rxjs';
import { MutationPayload } from '@core/graphql/errors/graphql-errors';
import { Connection, emptyConnection } from '@core/graphql/interfaces/connection';
import { GraphQLClient } from '@core/graphql/services/graphql-client.service';
import { GraphQLSubscriptionClient } from '@core/graphql/services/graphql-subscription-client.service';
import {
  buildGetHeroesOperation,
  CREATE_HERO,
  HERO_POWER_LEVEL_UPDATED,
  UPDATE_HERO,
} from '../graphql/hero.documents';
import { Hero, HeroPayload, HeroQuery } from '../interfaces/hero';

interface HeroesData {
  heroes: Connection<Hero>;
}

interface HeroMutationPayload extends MutationPayload {
  hero: Hero | null;
}

@Injectable({
  providedIn: 'root',
})
export class HeroesService {
  private readonly graphql = inject(GraphQLClient);
  private readonly subscriptions = inject(GraphQLSubscriptionClient);

  /** Lista reativa: refaz a query quando os signals lidos em `query` mudam. */
  getAllWithResource(query: () => HeroQuery) {
    return this.graphql.resource<HeroesData, Connection<Hero>>(
      () => buildGetHeroesOperation(query()),
      { defaultValue: emptyConnection<Hero>(), select: (data) => data.heroes },
    );
  }

  getAll(query: HeroQuery): Observable<Connection<Hero>> {
    const operation = buildGetHeroesOperation(query);
    return this.graphql
      .query<HeroesData>(operation.query, operation.variables)
      .pipe(map((data) => data.heroes));
  }

  /**
   * O schema não expõe `heroById`, então percorremos as páginas (ordenadas por nome, 50 por vez)
   * até encontrar o herói.
   */
  getById(id: string): Observable<Hero | undefined> {
    const firstPage: HeroQuery = { search: '', sortField: 'name', sortDirection: 'ASC', pageSize: 50 };

    return this.getAll(firstPage).pipe(
      expand((page) =>
        page.pageInfo.hasNextPage && !page.nodes.some((hero) => hero.id === id)
          ? this.getAll({ ...firstPage, after: page.pageInfo.endCursor })
          : EMPTY,
      ),
      map((page) => page.nodes.find((hero) => hero.id === id)),
      takeWhile((hero) => !hero, true),
      reduce((found: Hero | undefined, hero) => hero ?? found, undefined),
    );
  }

  create(payload: HeroPayload) {
    return this.graphql
      .mutate<HeroMutationPayload>(CREATE_HERO, 'createHero', { input: payload })
      .pipe(map((result) => result.hero as Hero));
  }

  update(heroId: string, payload: HeroPayload) {
    return this.graphql
      .mutate<HeroMutationPayload>(UPDATE_HERO, 'updateHero', { input: { heroId, ...payload } })
      .pipe(map((result) => result.hero as Hero));
  }

  powerLevelUpdated() {
    return this.subscriptions
      .subscribe<{ heroPowerLevelUpdated: Omit<Hero, 'powers' | 'team' | 'createdAt' | 'updatedAt'> }>(
        HERO_POWER_LEVEL_UPDATED,
      )
      .pipe(map((data) => data.heroPowerLevelUpdated));
  }
}
