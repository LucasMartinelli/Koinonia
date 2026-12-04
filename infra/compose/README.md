# Compose local — walking skeleton da Fase 1

A fonte de verdade do ambiente local é `projects/backend/docker-compose.yml`,
seguindo o padrão dos projetos irmãos. O `compose.yaml` deste diretório existe
apenas como caminho de compatibilidade e inclui esse mesmo arquivo, sem estado
ou configuração própria.

Comando canônico:

```sh
cd projects/backend
docker compose up --build
```

Compatibilidade a partir da raiz:

```sh
docker compose -f infra/compose/compose.yaml up --build
```

API em `http://localhost:18080`. O PostgreSQL fica disponível para ferramentas
locais em `127.0.0.1:15432` — as portas são vinculadas apenas a localhost e
evitam colisão com outros projetos da máquina.

Autenticação dev: header `Authorization: Bearer dev:<conta>` — as contas
fictícias estão em `projects/backend/modules/src/main/resources/db/devseed/R__fixtures_ficticias.sql`.

Verificação rápida da jornada:

```sh
curl -s -H 'Authorization: Bearer dev:membro' http://localhost:18080/api/v1/me/escalas
```

Para provar o critério 3 (confirmação sobrevive à falha de e-mail):

```sh
EMAIL_FALHAR=true docker compose up --build
```

O deploy na VPS e o ingresso (`cloudflared` ou gateway compartilhado) ficam
fora deste compose por decisão de escopo atual.
