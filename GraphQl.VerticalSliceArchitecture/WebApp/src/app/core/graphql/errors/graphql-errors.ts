import { GraphQLErrorItem } from '../interfaces/graphql-response';

/** Erros no array `errors` da resposta (validação da query, exceções não tratadas, custo excedido...). */
export class GraphQLRequestError extends Error {
  constructor(readonly errors: readonly GraphQLErrorItem[]) {
    super(errors.map((error) => error.message).join('\n') || 'Erro ao executar a operação GraphQL.');
    this.name = 'GraphQLRequestError';
  }
}

export interface InputValidationFailure {
  field: string;
  message: string;
}

/**
 * Erros de domínio declarados com [Error<T>] nas mutations (convenção de mutations do Hot Chocolate):
 * InputValidationError, NotFoundError e ConflictError.
 */
export interface PayloadError {
  __typename: 'InputValidationError' | 'NotFoundError' | 'ConflictError' | string;
  message: string;
  code?: string;
  failures?: InputValidationFailure[];
}

export interface MutationPayload {
  errors?: PayloadError[] | null;
}

export class PayloadErrorException extends Error {
  constructor(readonly errors: PayloadError[]) {
    super(describePayloadErrors(errors));
    this.name = 'PayloadErrorException';
  }

  get failures(): InputValidationFailure[] {
    return this.errors.flatMap((error) => error.failures ?? []);
  }
}

function describePayloadErrors(errors: PayloadError[]): string {
  return errors
    .map((error) =>
      error.failures?.length
        ? error.failures.map((failure) => failure.message).join('\n')
        : error.message,
    )
    .join('\n');
}

type ErrorWithCode = 'NotFoundError' | 'ConflictError';

/**
 * Seleção do campo `errors` de um payload. Toda union de erro do schema contém InputValidationError;
 * NotFoundError/ConflictError só podem ser incluídos quando fazem parte da union daquela mutation.
 */
export function payloadErrorsSelection(...withCode: ErrorWithCode[]): string {
  const codeFragments = withCode.map((type) => `... on ${type} { code }`).join(' ');
  return `errors { __typename ... on Error { message } ... on InputValidationError { failures { field message } } ${codeFragments} }`;
}

export function describeError(error: unknown): string {
  if (error instanceof GraphQLRequestError || error instanceof PayloadErrorException) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Ocorreu um erro inesperado.';
}
