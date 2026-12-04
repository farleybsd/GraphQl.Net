# Heroes GraphQL — WebApp

Front-end Angular 22 da WebApi `GraphQl.VerticalSliceArchitecture` (Hot Chocolate).

**Stack:** Angular 22 (zoneless, signals, `httpResource`, `linkedSignal`, signal forms) · Angular Material 22 · Tailwind CSS v4 com o design system do TailAdmin · `graphql-ws` para subscriptions.

## Como rodar

```bash
# 1. WebApi (porta 5111) — precisa do SQL Server em 127.0.0.1:1433
cd ../WebApi
dotnet run --launch-profile http

# 2. Front-end (porta 4200)
cd ../WebApp
npm install
npm start
```

A WebApi não tem CORS: o `ng serve` usa `proxy.conf.json` para encaminhar `/graphql` (HTTP e WebSocket) para `http://localhost:5111`. Use o perfil **http** da WebApi, porque o perfil https redireciona a requisição e quebra o proxy.

## Funcionalidades → operações GraphQL

| Tela | Operações |
|---|---|
| Dashboard | uma query com aliases (`heroes`, `teams`, `available: teams`, `onMission: teams`) + subscription `heroPowerLevelUpdated` |
| Heróis — lista | `heroes` com busca (`contains`), ordenação, tamanho de página e paginação por cursor |
| Heróis — novo/editar | `createHero` / `updateHero` (signal form com array de poderes) |
| Equipes — lista | `teams` com busca e filtro por `status` |
| Equipes — nova | `createTeam` |
| Equipes — detalhes | `teamById`, `addHeroToTeam`, `executeMission`, `completeMission` |

## Estrutura (padrão do curso Angular Moderno)

```
src/app
├── core/                    # infraestrutura usada uma vez
│   ├── graphql/             # GraphQLClient (HttpClient + httpResource), subscriptions, erros, OperationBuilder
│   ├── layout/              # layout TailAdmin: sidebar, header, backdrop, stores (signals)
│   └── provide-core.ts
├── features/                # uma pasta por área, com rotas lazy
│   ├── dashboard/
│   ├── heroes/  (pages/list, pages/create-or-edit + resolvers + schemas)
│   └── teams/   (pages/list, pages/create, pages/details + dialogs)
└── shared/                  # domínio e UI reutilizáveis
    ├── hero/  team/         # interfaces, documentos GraphQL, services, stores
    ├── ui/                  # badge, page-header, empty/error state, paginação, busca
    ├── dialog/  feedback/  signals/
```

## Observações

- **Análise de custo do Hot Chocolate** (`maxFieldCost` = 1000): com `where`/`order` passados como variáveis, ou `first` como variável, o custo estimado estoura. Por isso o `OperationBuilder` monta esses argumentos como literais a partir de valores conhecidos (whitelist). Só textos digitados e cursores vão como variáveis.
- O schema não tem `heroById`. A edição de herói percorre `heroes` página a página (50 por vez) até achar o id. Uma query `heroById` na WebApi deixaria isso mais simples.
- Tema claro/escuro: a classe `.dark` no `<html>` controla o Tailwind e o `color-scheme` do tema do Material (`src/styles/material-theme.scss`).
