# Plano do próximo passo — fechamento da Fase 1 (walking skeleton)

> **Status:** proposta para validação
> **Data:** 2026-12-03
> **Documentos relacionados:** [Plano de implementação da plataforma](2026-12-02-plano-implementacao-plataforma.md) · [ADR-0002](../04-decisoes/adr-0002-backend-unico-monolito-modular.md) · [ADR-0003](../04-decisoes/adr-0003-hexagonal-nas-bordas.md)

## 0. Por que este é o próximo passo

O plano da plataforma estabelece que as fases do núcleo não se sobrepõem — com exceção das trilhas controladas de cliente/plataforma — e que a Fase 1 só termina quando a **jornada cadastro → escala → confirmação → pendência** estiver demonstrável ponta a ponta **deployada na VPS atrás do Cloudflare Tunnel**, com os três critérios verificados em CI e em ambiente.

O ponto de partida real (levantamento 2026-12-03):

| Peça | Estado |
|---|---|
| Backend: módulos da Fase 1 | **implementados** — estrutura, identidade, pessoas, grupos, indicadores, nucleocomum (outbox/fila/auditoria), ministerial; 69 arquivos, compila verde |
| JornadaEscalaIT | **escrito** — cobre os 3 critérios (idempotência, isolamento entre unidades com 403, sobrevivência à falha de e-mail) + projeção `/api/v1/me/escalas`; precisa de execução verde confirmada com Docker |
| Migrações V001–V005 + devseed fictício | **implementadas** — em `modules/src/main/resources/db/` (plano dizia `db/migrations` na raiz — divergência a reconciliar, ver A4) |
| ADR-0002/0003/0004, D-0012–D-0015 | **registrados** |
| `contracts/openapi/koinonia-api-v1.yaml` | **existe** |
| `packages/api-client` (TS/Dart gerados) | **ausente** — item da Fase 0 |
| Maven Wrapper | **ausente** — exigido pela spec de alto nível |
| CI | cobre só design-system e mobile — **sem jobs de backend/admin** |
| `infra/compose` | **vazio** — sem Compose não há deploy; critério de saída bloqueado |
| Mobile ⇄ convergência | **não iniciada** — app 100% mockado ainda (a costura `ScalesRepository` já existe por desenho) |
| Admin ⇄ convergência | **não iniciada** — repositório abstrato existe, impl real ausente |

Leitura: o backend da Fase 1 está essencialmente construído; o que falta é **convergência dos clientes, esteira e deploy** — exatamente os itens ⇄ e o critério de saída. O residual da fase 5 do mock mobile (goldens, builds Android/iOS) é explicitamente fora deste passo: baixo valor contra a convergência.

## 1. Trilhas e sequência

### Trilha A — esteira e fundamentos (1–2 dias de trabalho de agente)

- [x] **A1.** ✅ 2026-12-03 — verde após 3 correções estruturais: failsafe ligado (ITs nunca rodavam!), spring-boot-starter-flyway (Flyway nunca rodava — armadilha da modularização do Boot 4), migração Jackson 2→3 nos beans injetados. JornadaEscalaIT 9/9, WorkerEmailFalhaIT 1/1. Confirmar verde local: `mvn verify` com Docker rodando (Testcontainers/PostgreSQL real). Se algum IT falhar, corrigir antes de qualquer convergência — clientes não merecem API quebrada.
- [x] **A2.** ✅ 2026-12-03 Maven Wrapper (`mvn -N wrapper:wrapper`) — spec exige; CI e agentes dependem disso.
- [x] **A3.** ✅ 2026-12-03 — jobs backend (mvn verify) e admin no ci.yml CI: adicionar jobs `backend` (compile, testes, ArchUnit, ITs com service postgres ou Testcontainers) e `admin` (lint, test, build) ao `.github/workflows/ci.yml`.
- [x] **A4.** ✅ 2026-12-03 — plano da plataforma reconciliado: migrações no jar dos módulos Reconciliar divergência de migrações: implementação vive em `modules/src/main/resources/db/migration` e o plano dizia `db/migrations` na raiz. **Recomendação: manter junto ao jar** (Flyway roda dentro das apps; compose não precisa montar SQL) e atualizar o plano da plataforma + tabela da spec — decisão pequena, registrar no plano, não precisa de ADR.
- [ ] **A5.** `packages/api-client`: gerar cliente TypeScript e Dart a partir do OpenAPI na CI (openapi-generator ou `openapi-typescript` + `openapi_generator` Dart — escolher na hora, preferir ferramenta com output enxuto e sem runtime pesado). Verificação de compatibilidade expand/contract na CI.

### Trilha B — convergência mobile ⇄ (o coração do passo)

A costura já existe: a UI do app fala com `ScalesRepository`/`AgendaRepository` atrás de contratos — trocar impl mock pela real não toca telas.

- [ ] **B1.** Ponto de decisão pequena: **autenticação da demo**. O backend aceita tokens `dev:` (provedor dev usado nos ITs). Opções: (a) app usa login dev com seletor de conta fictícia — rápido, suficiente para demonstrar a jornada; (b) criar projeto Firebase de dev e login real — exige decisão/criação de projeto Firebase (institucional?). **Recomendação: (a) agora, (b) antes de qualquer validação com pessoas reais** — registrar como pendente operacional, não bloqueia a convergência.
- [ ] **B2.** Cliente Dart real: `ApiScalesRepository implements ScalesRepository` + `/api/v1/me/escalas` e `PUT .../resposta` gerados do contrato, atrás de config de ambiente (base URL).
- [ ] **B3.** Troca seletiva mock↔real por sabor de execução: `--dart-define=KOINONIA_BACKEND=real|mock`. Mock continua disponível para demo offline — patrimônio do protótipo, não lixo.
- [ ] **B4.** Mapear a matriz F10 sobre erros reais: 409/versão (escala alterada → reconfirmação), falha de rede (estado conexão interrompida já existe), 403 (não autorizado). Testes de widget contra cliente falso + teste de integração contra API local no compose.
- [ ] **B5.** Capabilities efetivas: consumir endpoint de concessões; persona picker vira modo de demonstração explicitamente selado. (Pode escorregar para o fim se a jornada principal fechar antes — não é critério da Fase 1.)
- [ ] **B6.** Documentar avaliação do Flutter Web rodando contra API real — alimenta D-0009.

### Trilha C — convergência admin ⇄

- [ ] **C1.** Implementação real de `gestao-data.repository.ts` para pessoas/escalas/pendências usando o cliente TS gerado; demais áreas permanecem mockadas atrás do selo.
- [ ] **C2.** Auth dev equivalente (seletor de conta fictícia) na mesma decisão de B1.
- [ ] **C3.** Teste de jornada Playwright: secretaria cadastra → líder publica → pendência muda após confirmação (a confirmação pode ser feita via API/mobile no teste).

### Trilha D — deploy e verificação em ambiente (critério de saída)

- [x] **D1.** ✅ 2026-12-03 — compose local (db+api+worker, devseed, EMAIL_FALHAR para o critério 3). Fonte canônica em `projects/backend/docker-compose.yml`; `infra/compose` é apenas wrapper de compatibilidade. Imagens OCI validadas na CI. VPS, ingresso (`cloudflared` ou gateway compartilhado) e runbook ficam para o passo de deploy — decisão de escopo: só convergência local agora.
- [ ] **D2.** Deploy na VPS Hostinger atrás do Cloudflare Tunnel; runbook mínimo em `ops/`.
- [ ] **D3.** Verificar em ambiente os três critérios: repetição mantém resposta única; igreja A não lê/escreve na B; falha de e-mail não desfaz confirmação.
- [ ] **D4.** Demonstração gravada/presencial da jornada ponta a ponta — fecha a Fase 1.

### Trilha E — preparação não bloqueante das capacidades de plataforma

Esta trilha registra desde já as costuras exigidas pela Trilha P do plano da plataforma. Ela **não implementa produtos completos nem altera o critério de saída da Fase 1**; evita apenas que a primeira jornada nasça com decisões incompatíveis com comunicação, mídia, pagamentos, conteúdo licenciado, IA e offline essencial.

- [ ] **E1.** Revisar `NotificacaoPort`, outbox e caixa de avisos antes de fechar a convergência: canal, preferência/opt-in, template, chave de idempotência e referência persistente precisam permitir WhatsApp/push futuros sem reescrever a jornada.
- [ ] **E2.** Registrar no backlog técnico os contratos mínimos de conteúdo externo: provedor, tipo de incorporação/link, fonte, licença, audiência e validade — necessários para transmissão, pregações, Bíblia/Harpa e materiais oficiais.
- [ ] **E3.** Ao mapear erros mobile em B4, separar estados de conexão, rascunho seguro e confirmação pendente; a confirmação de escala continua valendo somente após resposta do servidor.
- [x] **E4.** ✅ 2026-12-03 — decisões D-0024 a D-0029 registradas como pendentes no log, sem aguardar a fase de tesouraria, mídia ou IA.
- [ ] **E5.** Preparar uma página curta de inventário de provedores e restrições — WhatsApp oficial, pagamentos, contabilidade, vídeo, fontes bíblicas/Harpa e IA — para o discovery paralelo, sem consumir dados reais.

## 2. Ordem de execução recomendada

1. **A1 → A2 → D1** primeiro: sem verde local e sem compose, nada converge nem deploya.
2. **A5 + B2/B3** em sequência: contrato gera cliente, cliente pluga na costura.
3. **B4/B1** fecha a demo mobile real; **C1–C3** em paralelo ou logo depois.
4. **A3** assim que os primeiros artefatos existirem (não deixar CI para o fim).
5. **E1/E3** acompanham a convergência de notificações e erros offline; **E2/E5** continuam como preparação curta e não bloqueante.
6. **D2–D4** fecha o passo e a Fase 1.

## 3. O que este plano não faz

- não implementa Fase 2 (cadastro completo/importação) nem produtos completos de P1/P2;
- não implementa chat geral, rede social, marketplace, Bíblia/Harpa próprias, IA em produção, streaming próprio, contabilidade completa ou sincronização offline universal — mas a Trilha E prepara contratos, decisões e discovery para que essas capacidades não sejam ignoradas;
- não resolve o residual da fase 5 do mock mobile (goldens, a11y automatizada, builds de loja) — trilha paralela de baixa prioridade;
- não cria projeto Firebase real nem decide D-0009/D-0004 — apenas registra as pendências operacionais;
- não melhora cobertura do backend além dos ITs existentes (verde primeiro, expandir depois).

## 4. Perguntas para validar antes de começar

1. Login dev (seletor de conta fictícia) é aceitável para a primeira demonstração, ou o projeto Firebase de dev já deve ser criado agora?
2. VPS Hostinger já está provisionada e acessível para o D2, ou o deploy fica para uma segunda etapa?
3. A divergência das migrações (A4) pode ser resolvida atualizando o plano/spec para refletir a implementação?
