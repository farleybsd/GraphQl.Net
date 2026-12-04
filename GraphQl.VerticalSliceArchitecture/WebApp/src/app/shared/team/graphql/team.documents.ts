import { payloadErrorsSelection } from '@core/graphql/errors/graphql-errors';
import { OperationBuilder, pagingArguments } from '@core/graphql/functions/operation-builder';
import { PAGE_INFO_FIELDS } from '@core/graphql/interfaces/connection';
import { GraphQLOperation } from '@core/graphql/interfaces/graphql-response';
import { TeamQuery } from '../interfaces/team';

export const TEAM_SUMMARY_FIELDS = `
  id
  name
  totalPowerLevel
  status
  createdAt
  updatedAt
`;

export const TEAM_DETAIL_FIELDS = `
  ${TEAM_SUMMARY_FIELDS}
  heroes { id name alias powerLevel }
  missions { id description status createdAt updatedAt }
`;

/** Query `teams` com busca por nome e filtro de status (ver OperationBuilder). */
export function buildGetTeamsOperation(query: TeamQuery): GraphQLOperation {
  return new OperationBuilder().build('GetTeams', (builder) => {
    const args = pagingArguments(builder, query.pageSize, query);
    const filters: string[] = [];

    const search = query.search.trim();
    if (search) {
      filters.push(`{ name: { contains: ${builder.variable('search', 'String', search)} } }`);
    }
    if (query.status === 'AVAILABLE' || query.status === 'ON_MISSION') {
      filters.push(`{ status: { eq: ${query.status} } }`);
    }
    if (filters.length) {
      args.push(`where: { and: [${filters.join(', ')}] }`);
    }
    args.push('order: [{ name: ASC }]');

    return `teams(${args.join(', ')}) { totalCount ${PAGE_INFO_FIELDS} nodes { ${TEAM_SUMMARY_FIELDS} } }`;
  });
}

export const GET_TEAM_BY_ID = `
  query GetTeamById($teamId: TeamId!) {
    teamById(teamId: $teamId) { ${TEAM_DETAIL_FIELDS} }
  }
`;

export const CREATE_TEAM = `
  mutation CreateTeam($input: CreateTeamInput!) {
    createTeam(input: $input) {
      team { ${TEAM_DETAIL_FIELDS} }
      ${payloadErrorsSelection()}
    }
  }
`;

export const ADD_HERO_TO_TEAM = `
  mutation AddHeroToTeam($input: AddHeroToTeamInput!) {
    addHeroToTeam(input: $input) {
      team { ${TEAM_DETAIL_FIELDS} }
      ${payloadErrorsSelection('NotFoundError')}
    }
  }
`;

export const EXECUTE_MISSION = `
  mutation ExecuteMission($input: ExecuteMissionInput!) {
    executeMission(input: $input) {
      team { ${TEAM_DETAIL_FIELDS} }
      ${payloadErrorsSelection('NotFoundError', 'ConflictError')}
    }
  }
`;

export const COMPLETE_MISSION = `
  mutation CompleteMission($input: CompleteMissionInput!) {
    completeMission(input: $input) {
      team { ${TEAM_DETAIL_FIELDS} }
      ${payloadErrorsSelection('NotFoundError', 'ConflictError')}
    }
  }
`;
