# Heroes REST API

API REST em .NET 10 (Minimal APIs) que consome a WebApi GraphQL (Hot Chocolate) por HTTP. Ela não referencia nenhum projeto da solução: o único contrato é o schema GraphQL.

## Endpoints

| Método | Rota | Operação GraphQL |
|---|---|---|
| GET | `/api/heroes?search=&sortBy=&sortDirection=&pageSize=&after=&before=` | `heroes` |
| GET | `/api/heroes/{id}` | `heroes` (paginado: o schema não tem `heroById`) |
| POST | `/api/heroes` | `createHero` |
| PUT | `/api/heroes/{id}` | `updateHero` |
| GET | `/api/teams?search=&status=&sortBy=&sortDirection=&pageSize=&after=&before=` | `teams` |
| GET | `/api/teams/{id}` | `teamById` |
| POST | `/api/teams` | `createTeam` |
| POST | `/api/teams/{id}/heroes` | `addHeroToTeam` |
| POST | `/api/teams/{id}/missions` | `executeMission` |
| POST | `/api/teams/{id}/missions/current/complete` | `completeMission` |

- Enums vão em PascalCase, tanto no JSON quanto na query string: `sortBy=PowerLevel`, `status=OnMission`, `sortDirection=Desc`.
- A paginação é por cursor: `pageSize` vai de 1 a 50 (padrão 10). Para a próxima página, use `after=pageInfo.endCursor`; para a anterior, `before=pageInfo.startCursor`.
- Documentação (Development): `/scalar` (UI) e `/openapi/v1.json`.
- Health: `/alive` (processo) e `/health` (também testa a WebApi GraphQL).

## Erros (ProblemDetails, RFC 9457)

| Origem no GraphQL | HTTP |
|---|---|
| `InputValidationError` | 400, com `errors` por campo (`powers[0].powerLevel`) |
| `NotFoundError` | 404, com `code` do domínio (`Hero.NotFound`) |
| `ConflictError` | 409, com `code` do domínio (`Equipe.SemHerois`) |
| `errors` de nível superior (query inválida, custo excedido) | 502 |
| WebApi fora do ar, timeout, circuito aberto | 503 |

## Decisões

- **HttpClient tipado em vez do StrawberryShake.** No StrawberryShake as operações são estáticas, então filtros, ordenação e `first` teriam de ir como variáveis, e isso estoura a análise de custo do Hot Chocolate (`maxFieldCost` 1000, erro HC0047). O `GraphQLOperationBuilder` põe esses argumentos como literais vindos de enums e números limitados. Só texto livre (busca) e cursores vão como variáveis.
- **Queries por GET, mutations por POST.** O resilience handler padrão (retry, circuit breaker e timeouts) tem retry desligado para métodos não seguros. Leituras são repetidas após falhas transitórias, mas uma mutation nunca é reenviada e não cria nada em duplicidade.
- **Aliases nas mutations** (`payload: createHero { result: hero ... }`): todo payload chega com o mesmo formato, e um único `MutateAsync<T>` trata resultado e erros.

## Rodar

```bash
# Com a stack do Docker no ar (infra/), apontando para a WebApi via Traefik:
GraphQL__Endpoint=http://api.heroes.localhost/graphql dotnet run --project RestApi
# -> http://localhost:5211/scalar
```

A configuração fica em `GraphQL:Endpoint` (padrão `http://localhost:5111/graphql`, que é a WebApi rodando localmente com o perfil http). No Docker Compose, o serviço `restapi` fica em http://rest.heroes.localhost.
