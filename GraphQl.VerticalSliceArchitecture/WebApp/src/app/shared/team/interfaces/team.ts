import { PageCursor } from '@core/graphql/interfaces/connection';

export type TeamStatus = 'AVAILABLE' | 'ON_MISSION';
export type MissionStatus = 'IN_PROGRESS' | 'COMPLETE';

export interface Mission {
  id: string;
  description: string;
  status: MissionStatus;
  createdAt: string;
  updatedAt: string | null;
}

export interface TeamHero {
  id: string;
  name: string;
  alias: string;
  powerLevel: number;
}

/** Item da listagem `teams`. */
export interface TeamSummary {
  id: string;
  name: string;
  totalPowerLevel: number;
  status: TeamStatus;
  createdAt: string;
  updatedAt: string | null;
}

/** `teamById` e payload das mutations de equipe. */
export interface TeamDetail extends TeamSummary {
  heroes: TeamHero[];
  missions: Mission[];
}

export interface TeamQuery extends PageCursor {
  search: string;
  status: TeamStatus | null;
  pageSize: number;
}

export const TEAM_NAME_MAX_LENGTH = 100;
export const MISSION_DESCRIPTION_MAX_LENGTH = 500;
