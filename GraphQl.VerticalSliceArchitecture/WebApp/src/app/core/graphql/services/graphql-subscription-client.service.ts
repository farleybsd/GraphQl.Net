import { computed, inject, Injectable, signal } from '@angular/core';
import { createClient } from 'graphql-ws';
import { Observable } from 'rxjs';
import { GraphQLRequestError } from '../errors/graphql-errors';
import { GRAPHQL_WS_URL } from '../tokens/graphql-endpoint';

export type RealtimeStatus = 'idle' | 'connecting' | 'connected' | 'disconnected';

/**
 * Subscriptions GraphQL via WebSocket (graphql-transport-ws, suportado pelo Hot Chocolate).
 * O cliente é lazy: a conexão abre na primeira inscrição e fecha quando a última termina.
 */
@Injectable({
  providedIn: 'root',
})
export class GraphQLSubscriptionClient {
  private readonly state = signal<RealtimeStatus>('idle');

  readonly status = computed(() => this.state());

  private readonly client = createClient({
    url: inject(GRAPHQL_WS_URL),
    lazy: true,
    retryAttempts: Number.POSITIVE_INFINITY,
    shouldRetry: () => true,
    retryWait: () => new Promise((resolve) => setTimeout(resolve, 3000)),
    on: {
      connecting: () => this.state.set('connecting'),
      connected: () => this.state.set('connected'),
      closed: () => this.state.set('disconnected'),
    },
  });

  subscribe<TData>(query: string, variables?: Record<string, unknown>): Observable<TData> {
    return new Observable<TData>((subscriber) =>
      this.client.subscribe<TData>(
        { query, variables },
        {
          next: (result) => {
            if (result.errors?.length) {
              subscriber.error(new GraphQLRequestError(result.errors));
            } else if (result.data) {
              subscriber.next(result.data);
            }
          },
          error: (error) => subscriber.error(error),
          complete: () => subscriber.complete(),
        },
      ),
    );
  }
}
