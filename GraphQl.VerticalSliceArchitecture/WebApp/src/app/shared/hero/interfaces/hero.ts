import { PageCursor, SortDirection } from '@core/graphql/interfaces/connection';

export interface Power {
  name: string;
  powerLevel: number;
}

export interface HeroTeamRef {
  id: string;
  name: string;
}

export interface Hero {
  id: string;
  name: string;
  alias: string;
  /** Soma dos níveis dos poderes, calculada pelo domínio. */
  powerLevel: number;
  powers: Power[];
  createdAt: string;
  updatedAt: string | null;
  team: HeroTeamRef | null;
}

/** Corpo de createHero / updateHero. */
export interface HeroPayload {
  name: string;
  alias: string;
  powers: Power[];
}

export type HeroSortField = 'name' | 'alias' | 'powerLevel';

export interface HeroQuery extends PageCursor {
  search: string;
  sortField: HeroSortField;
  sortDirection: SortDirection;
  pageSize: number;
}

/** Evento recebido pela subscription heroPowerLevelUpdated. */
export interface PowerLevelUpdate {
  id: string;
  name: string;
  alias: string;
  powerLevel: number;
  receivedAt: Date;
}

export const POWER_LEVEL_MIN = 1;
export const POWER_LEVEL_MAX = 10;
export const HERO_NAME_MAX_LENGTH = 100;
export const HERO_ALIAS_MAX_LENGTH = 100;
export const POWER_NAME_MAX_LENGTH = 50;
