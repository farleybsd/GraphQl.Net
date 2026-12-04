import { payloadErrorsSelection } from '@core/graphql/errors/graphql-errors';
import { OperationBuilder, pagingArguments } from '@core/graphql/functions/operation-builder';
import { PAGE_INFO_FIELDS } from '@core/graphql/interfaces/connection';
import { GraphQLOperation } from '@core/graphql/interfaces/graphql-response';
import { HeroQuery, HeroSortField } from '../interfaces/hero';

const SORT_FIELDS: Record<HeroSortField, string> = { name: 'name', alias: 'alias', powerLevel: 'powerLevel' };

export const HERO_FIELDS = `
  id
  name
  alias
  powerLevel
  powers { name powerLevel }
  createdAt
  updatedAt
  team { id name }
`;

/** Query `heroes` com paginação, busca por nome/alias e ordenação (ver OperationBuilder). */
export function buildGetHeroesOperation(query: HeroQuery): GraphQLOperation {
  return new OperationBuilder().build('GetHeroes', (builder) => {
    const args = pagingArguments(builder, query.pageSize, query);

    const search = query.search.trim();
    if (search) {
      const term = builder.variable('search', 'String', search);
      args.push(`where: { or: [{ name: { contains: ${term} } }, { alias: { contains: ${term} } }] }`);
    }

    const direction = query.sortDirection === 'DESC' ? 'DESC' : 'ASC';
    args.push(`order: [{ ${SORT_FIELDS[query.sortField] ?? 'name'}: ${direction} }]`);

    return `heroes(${args.join(', ')}) { totalCount ${PAGE_INFO_FIELDS} nodes { ${HERO_FIELDS} } }`;
  });
}

export const CREATE_HERO = `
  mutation CreateHero($input: CreateHeroInput!) {
    createHero(input: $input) {
      hero { ${HERO_FIELDS} }
      ${payloadErrorsSelection()}
    }
  }
`;

export const UPDATE_HERO = `
  mutation UpdateHero($input: UpdateHeroInput!) {
    updateHero(input: $input) {
      hero { ${HERO_FIELDS} }
      ${payloadErrorsSelection('NotFoundError')}
    }
  }
`;

export const HERO_POWER_LEVEL_UPDATED = `
  subscription OnHeroPowerLevelUpdated {
    heroPowerLevelUpdated { id name alias powerLevel }
  }
`;
