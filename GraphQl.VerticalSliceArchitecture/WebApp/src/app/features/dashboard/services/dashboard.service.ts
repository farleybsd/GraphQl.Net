import { inject, Injectable } from '@angular/core';
import { GraphQLClient } from '@core/graphql/services/graphql-client.service';
import { Hero } from '@shared/hero/interfaces/hero';
import { TeamSummary } from '@shared/team/interfaces/team';

export type TopHero = Pick<Hero, 'id' | 'name' | 'alias' | 'powerLevel' | 'team'>;
export type TopTeam = Pick<TeamSummary, 'id' | 'name' | 'totalPowerLevel' | 'status'>;

export interface DashboardSummary {
  heroes: { totalCount: number; nodes: TopHero[] };
  teams: { totalCount: number; nodes: TopTeam[] };
  available: { totalCount: number };
  onMission: { totalCount: number };
}

/**
 * Uma única requisição traz todos os números do dashboard — o mesmo campo `teams`
 * é consultado três vezes com aliases e filtros diferentes.
 */
const DASHBOARD_SUMMARY = `
  query DashboardSummary {
    heroes(first: 5, order: [{ powerLevel: DESC }]) {
      totalCount
      nodes { id name alias powerLevel team { id name } }
    }
    teams(first: 5, order: [{ totalPowerLevel: DESC }]) {
      totalCount
      nodes { id name totalPowerLevel status }
    }
    available: teams(first: 1, where: { status: { eq: AVAILABLE } }) { totalCount }
    onMission: teams(first: 1, where: { status: { eq: ON_MISSION } }) { totalCount }
  }
`;

const EMPTY_SUMMARY: DashboardSummary = {
  heroes: { totalCount: 0, nodes: [] },
  teams: { totalCount: 0, nodes: [] },
  available: { totalCount: 0 },
  onMission: { totalCount: 0 },
};

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private readonly graphql = inject(GraphQLClient);

  getSummaryWithResource() {
    return this.graphql.resource<DashboardSummary, DashboardSummary>(
      () => ({ query: DASHBOARD_SUMMARY }),
      { defaultValue: EMPTY_SUMMARY, select: (data) => data },
    );
  }
}
