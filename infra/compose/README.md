# Compose local — walking skeleton da Fase 1

Sobe `db` (PostgreSQL 18), `api` e `worker` com os dados fictícios do
devseed — a mesma estrutura institucional fictícia dos mocks (sede +
congregação norte).

```sh
docker compose -f infra/compose/compose.yaml up --build
```

API em `http://localhost:8080`. Autenticação dev: header
`Authorization: Bearer dev:<conta>` — as contas fictícias estão em
`projects/backend/modules/src/main/resources/db/devseed/V900__fixtures_ficticias.sql`.

Verificação rápida da jornada:

```sh
curl -s -H 'Authorization: Bearer dev:membro' http://localhost:8080/api/v1/me/escalas
```

Para provar o critério 3 (confirmação sobrevive à falha de e-mail):
`EMAIL_FALHAR=true docker compose -f infra/compose/compose.yaml up --build`

O `cloudflared` entra neste compose quando o deploy na VPS for decidido —
a trilha de deploy ficou fora do passo atual por decisão de escopo.
