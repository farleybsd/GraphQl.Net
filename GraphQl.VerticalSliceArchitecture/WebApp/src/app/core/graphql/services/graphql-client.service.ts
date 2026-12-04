import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import { FeedbackService } from '@shared/feedback/services/feedback.service';
import {
  describeError,
  GraphQLRequestError,
  MutationPayload,
  PayloadErrorException,
} from '../errors/graphql-errors';
import { GraphQLOperation, GraphQLResponse } from '../interfaces/graphql-response';
import { GRAPHQL_HTTP_URL } from '../tokens/graphql-endpoint';

function unwrapResponse<TData>(response: GraphQLResponse<TData>): TData {
  if (response.errors?.length) {
    throw new GraphQLRequestError(response.errors);
  }
  if (response.data == null) {
    throw new GraphQLRequestError([{ message: 'A resposta GraphQL não contém dados.' }]);
  }
  return response.data;
}

export interface GraphQLResourceOptions<TData, TValue> {
  defaultValue: TValue;
  select: (data: TData) => TValue;
}

/**
 * Cliente GraphQL mínimo sobre o HttpClient: toda operação é um POST em /graphql
 * com `{ query, variables }`. Não há cache normalizado — o estado fica em signals.
 */
@Injectable({
  providedIn: 'root',
})
export class GraphQLClient {
  private readonly httpClient = inject(HttpClient);
  private readonly endpoint = inject(GRAPHQL_HTTP_URL);
  private readonly feedbackService = inject(FeedbackService);

  /** Query imperativa (resolvers, diálogos). */
  query<TData, TVariables extends object = Record<string, unknown>>(
    query: string,
    variables?: TVariables,
  ): Observable<TData> {
    return this.httpClient
      .post<GraphQLResponse<TData>>(this.endpoint, { query, variables })
      .pipe(map(unwrapResponse), catchError((error) => this.notify(error)));
  }

  /**
   * Executa uma mutation e devolve o payload do campo `field`.
   * Se o payload trouxer `errors` (InputValidationError, NotFoundError, ConflictError) o Observable falha
   * com PayloadErrorException.
   */
  mutate<TPayload extends MutationPayload, TVariables extends object = Record<string, unknown>>(
    mutation: string,
    field: string,
    variables?: TVariables,
  ): Observable<TPayload> {
    return this.httpClient
      .post<GraphQLResponse<Record<string, TPayload>>>(this.endpoint, { query: mutation, variables })
      .pipe(
        map((response) => {
          const payload = unwrapResponse(response)[field];
          if (payload.errors?.length) {
            throw new PayloadErrorException(payload.errors);
          }
          return payload;
        }),
        catchError((error) => this.notify(error)),
      );
  }

  /**
   * Query reativa baseada em `httpResource`: refaz a requisição sempre que os signals lidos em
   * `operation` mudam. Retornar `undefined` deixa o resource ocioso.
   */
  resource<TData, TValue>(
    operation: () => GraphQLOperation<object> | undefined,
    options: GraphQLResourceOptions<TData, TValue>,
  ): HttpResourceRef<TValue> {
    return httpResource<TValue>(
      () => {
        const current = operation();
        if (!current) {
          return undefined;
        }
        return { url: this.endpoint, method: 'POST', body: current };
      },
      {
        defaultValue: options.defaultValue,
        parse: (raw) => options.select(unwrapResponse(raw as GraphQLResponse<TData>)),
      },
    );
  }

  private notify(error: unknown) {
    // Erros HTTP (rede, 5xx) já são exibidos pelo interceptor.
    if (error instanceof GraphQLRequestError || error instanceof PayloadErrorException) {
      this.feedbackService.error(describeError(error));
    }
    return throwError(() => error);
  }
}
