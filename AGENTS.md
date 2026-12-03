# Koinonia — guia para agentes

Plataforma white-label para ministérios das Assembleias de Deus; primeira instância: AD Belém/SP. Documentação principal em `docs/README.md`; design em `DESIGN.md` e `design-system/README.md`.

## Projetos

- `projects/admin`: backoffice Angular 22 + PrimeNG, atualmente protótipo navegável 100% mockado. Não usar dados reais. O seletor de perfil é demonstração, não autenticação.
- `projects/mobile`: app Flutter de membros, também em construção/mock. Não modificar sem pedido explícito.
- `design-system`: fonte dos tokens. Componentes consomem aliases `--color-*`; nunca primitivos `--adb-*` diretamente.

## Comandos

```bash
npm run tokens:check
npm run admin:start
npm run admin:verify
npm run admin:test:e2e
```

Em `projects/admin`, `npm run verify` executa typecheck, lint, testes unitários e build. `npm run lint:ui` bloqueia `<p-button>` fora do wrapper, hex em SCSS, `::ng-deep` e `!important` em overrides PrimeNG.

## Licença PrimeUI

PrimeNG 22 exige licença. Não commitar chave. Use `PRIMEUI_LICENSE` no ambiente ou `projects/admin/.env.local` (ignorado); `scripts/write-primeui-license.mjs` gera o arquivo local antes dos comandos npm.

## Convenções

- Documentos em português.
- Angular standalone, signals, Reactive Forms, control flow nativo e `ChangeDetectionStrategy.OnPush`.
- Rotas do admin sob `/gestao`; capabilities reais serão validadas futuramente pela API, mas o mock já usa `capabilityGuard` para UX de autorização.
- Artefatos de validação visual (`output/`, `test-results/`, `playwright-report/`) são temporários e não devem ser commitados.
- Não commitar nem fazer push sem pedido explícito do usuário.

## Backend (`projects/backend`)

- Verificação completa: `./mvnw test` na raiz de `projects/backend` — os testes de integração (`*IT`, Testcontainers/PostgreSQL 18) rodam no surefire junto com os unitários. **Nunca** verificar só com `compile` ou testes unitários: ITs fora do comando padrão já esconderam bugs reais (reversão de importação, controller de avisos).
- Docker: a stack dev é `docker compose up` em `projects/backend` com projeto nomeado `koinonia` — api em `http://localhost:18080` (a 8080 é de outro projeto da máquina). O volume `backend_pgdata` NÃO é deste projeto; não removê-lo.
- Smoke da jornada ponta a ponta: `projects/backend/scripts/smoke-jornada.sh`.
- Arquitetura: monólito modular com fronteiras verificadas por ArchUnit — comunicação inter-módulo somente pelas interfaces de `*/api/`; autorização nos application services via `Autorizacao` (contexto ambiente), nunca só no controller; dinheiro sempre em centavos (`long`), nunca ponto flutuante.
- Fixtures fictícias ficam em `db/devseed` e só entram via `FLYWAY_LOCATIONS` explícito; tokens dev no formato `dev:<uid>` (fixtures: secretaria/lider/membro/tesoureiro).
