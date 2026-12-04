import { DOCUMENT, inject, InjectionToken } from '@angular/core';

/** Endpoint HTTP. Em desenvolvimento o proxy do `ng serve` encaminha /graphql para a WebApi. */
export const GRAPHQL_HTTP_URL = new InjectionToken<string>('GRAPHQL_HTTP_URL', {
  providedIn: 'root',
  factory: () => '/graphql',
});

/** Endpoint WebSocket (protocolo graphql-transport-ws) usado pelas subscriptions. */
export const GRAPHQL_WS_URL = new InjectionToken<string>('GRAPHQL_WS_URL', {
  providedIn: 'root',
  factory: () => {
    const { location } = inject(DOCUMENT);
    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${location.host}${inject(GRAPHQL_HTTP_URL)}`;
  },
});
