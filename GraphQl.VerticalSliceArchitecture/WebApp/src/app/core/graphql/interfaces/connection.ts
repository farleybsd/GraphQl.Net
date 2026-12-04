/** Formato Relay usado pelo [UsePaging] do Hot Chocolate. */
export interface PageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startCursor: string | null;
  endCursor: string | null;
}

export interface Connection<T> {
  totalCount: number;
  pageInfo: PageInfo;
  nodes: T[];
}

export type SortDirection = 'ASC' | 'DESC';

/** Cursor da página atual: `after` avança, `before` volta. */
export interface PageCursor {
  after?: string | null;
  before?: string | null;
}

export const PAGE_INFO_FIELDS = `pageInfo { hasNextPage hasPreviousPage startCursor endCursor }`;

export function emptyConnection<T>(): Connection<T> {
  return {
    totalCount: 0,
    nodes: [],
    pageInfo: { hasNextPage: false, hasPreviousPage: false, startCursor: null, endCursor: null },
  };
}
