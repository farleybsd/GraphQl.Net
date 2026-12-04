# infra — Docker Compose

Sobe a stack completa, no mesmo fluxo do Aspire AppHost (`tools/AppHost`):

```
sqlserver ──healthy──> migrations ──ok──> seeder ──ok──> webapi ──healthy──> webapp (nginx)
                                                                    └──healthy──> restapi
```

O **Traefik** é o único ponto de entrada HTTP (porta 80) e roteia por host:

| URL | Destino |
|---|---|
| http://heroes.localhost | `webapp` (Angular) |
| http://heroes.localhost/graphql | `webapi` (HTTP + WebSocket, mesmo host do front: sem CORS) |
| http://api.heroes.localhost/graphql | `webapi` (Nitro IDE) |
| http://rest.heroes.localhost/scalar | `restapi` (API REST sobre o GraphQL) |
| http://traefik.heroes.localhost | dashboard do Traefik |

`*.localhost` resolve para 127.0.0.1 no Chrome, Edge e Firefox sem mexer no arquivo hosts. Para outras ferramentas, use `curl -H "Host: heroes.localhost" http://127.0.0.1/` ou adicione as entradas em `C:\Windows\System32\drivers\etc\hosts`.

| Serviço | O que faz | Porta no host |
|---|---|---|
| `sqlserver` | SQL Server 2025 (volume `sqldata`) | `14333` |
| `migrations` | Bundle do EF Core: cria o banco e aplica as migrations, depois termina | — |
| `seeder` | Dados de exemplo (Bogus). Idempotente, depois termina | — |
| `traefik` | Reverse proxy (provider Docker, rotas definidas por labels) | `80` |
| `webapi` | API GraphQL (Hot Chocolate) + Nitro IDE | via Traefik |
| `restapi` | API REST (.NET 10) que consome a `webapi` pela rede interna | via Traefik |
| `webapp` | Angular servido pelo Nginx (só arquivos estáticos + fallback da SPA) | via Traefik |

## Uso

```bash
cd infra
cp .env.example .env        # opcional: senha e portas
docker compose up -d --build
```

- App: http://heroes.localhost
- Nitro IDE: http://api.heroes.localhost/graphql
- API REST: http://rest.heroes.localhost/scalar
- Traefik: http://traefik.heroes.localhost
- SQL Server: `localhost,14333` (usuário `sa`, senha do `.env`)

## Comandos úteis

```bash
docker compose logs -f webapi                # logs da API
docker compose run --rm migrations           # reaplicar migrations depois de criar uma nova
docker compose up -d --build webapi webapp   # rebuild depois de mudar o código
docker compose down                          # para tudo (mantém o banco)
docker compose down -v                       # para tudo e apaga o banco
```

## Arquivos

- `docker-compose.yml` — orquestração
- `docker/backend.Dockerfile` — um Dockerfile com quatro targets: `webapi`, `restapi`, `migrations`, `seeder`
- `docker/webapp.Dockerfile` — build do Angular + Nginx
- `nginx/default.conf` — SPA fallback e cache dos assets (o `/graphql` é roteado pelo Traefik)
