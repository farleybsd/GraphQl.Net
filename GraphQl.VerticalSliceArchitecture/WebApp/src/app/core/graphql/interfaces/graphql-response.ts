export interface GraphQLErrorItem {
  message: string;
  path?: readonly (string | number)[];
  extensions?: Record<string, unknown>;
}

export interface GraphQLResponse<TData> {
  data?: TData | null;
  errors?: readonly GraphQLErrorItem[];
}

export interface GraphQLOperation<TVariables extends object = Record<string, unknown>> {
  query: string;
  variables?: TVariables;
  operationName?: string;
}
