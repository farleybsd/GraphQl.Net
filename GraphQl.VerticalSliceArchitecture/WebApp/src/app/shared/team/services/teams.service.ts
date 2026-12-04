import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { MutationPayload } from '@core/graphql/errors/graphql-errors';
import { Connection, emptyConnection } from '@core/graphql/interfaces/connection';
import { GraphQLClient } from '@core/graphql/services/graphql-client.service';
import {
  ADD_HERO_TO_TEAM,
  buildGetTeamsOperation,
  COMPLETE_MISSION,
  CREATE_TEAM,
  EXECUTE_MISSION,
  GET_TEAM_BY_ID,
} from '../graphql/team.documents';
import { TeamDetail, TeamQuery, TeamSummary } from '../interfaces/team';

interface TeamsData {
  teams: Connection<TeamSummary>;
}

interface TeamByIdData {
  teamById: TeamDetail | null;
}

interface TeamMutationPayload extends MutationPayload {
  team: TeamDetail | null;
}

@Injectable({
  providedIn: 'root',
})
export class TeamsService {
  private readonly graphql = inject(GraphQLClient);

  getAllWithResource(query: () => TeamQuery) {
    return this.graphql.resource<TeamsData, Connection<TeamSummary>>(
      () => buildGetTeamsOperation(query()),
      { defaultValue: emptyConnection<TeamSummary>(), select: (data) => data.teams },
    );
  }

  /** `null` quando a equipe não existe; o resource fica ocioso enquanto não houver id. */
  getByIdWithResource(teamId: () => string | undefined) {
    return this.graphql.resource<TeamByIdData, TeamDetail | null>(
      () => {
        const id = teamId();
        return id ? { query: GET_TEAM_BY_ID, variables: { teamId: id } } : undefined;
      },
      { defaultValue: null, select: (data) => data.teamById },
    );
  }

  create(name: string) {
    return this.mutate(CREATE_TEAM, 'createTeam', { name });
  }

  addHero(teamId: string, heroId: string) {
    return this.mutate(ADD_HERO_TO_TEAM, 'addHeroToTeam', { teamId, heroId });
  }

  executeMission(teamId: string, description: string) {
    return this.mutate(EXECUTE_MISSION, 'executeMission', { teamId, description });
  }

  completeMission(teamId: string) {
    return this.mutate(COMPLETE_MISSION, 'completeMission', { teamId });
  }

  private mutate(document: string, field: string, input: object) {
    return this.graphql
      .mutate<TeamMutationPayload>(document, field, { input })
      .pipe(map((payload) => payload.team as TeamDetail));
  }
}
