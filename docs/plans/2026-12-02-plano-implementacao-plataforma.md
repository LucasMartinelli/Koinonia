# Plano de implementação — backend modular e primeira jornada do Koinonia

> **Status:** proposta para validação
> **Data:** 2026-12-02
> **Última revisão:** 2026-12-05 — inclusão da programação parametrizável da SPEC-F14; revisão anterior em 2026-12-03 incluiu a Trilha P e as decisões D-0024 a D-0029
> **Documentos relacionados:** [Arquitetura de alto nível](../03-especificacoes/tecnicas/spec-tecnica-arquitetura-alto-nivel-mvp.md) · [ADR-0001 — backoffice único e modular](../04-decisoes/adr-0001-backoffice-unico-modular.md) · [Spec do backoffice mockado](../03-especificacoes/tecnicas/spec-tecnica-backoffice-mockado.md) · [PRD](../02-produto/prd-plataforma-integrada.md) · [Concepção funcional](../02-produto/concepcao-funcional-consolidada.md) · [Log de decisões](../04-decisoes/decision-log.md)

Este plano descreve como criar o **backend** do Koinonia e integrá-lo aos clientes que já estão nascendo: a estrutura do projeto, a modularização interna, o mapeamento dos domínios e funcionalidades do piloto para módulos de código e as fases de construção em fatias verticais ponta a ponta.

**Premissas.** Equipe enxuta no piloto (uma pessoa ou poucas, com auxílio de agentes); operação na VPS única com Docker Compose; dados fictícios até homologação institucional. Se o quadro de pessoas mudar para times separados por cliente, revisitar o grau de isolamento dos módulos (ver Fase 0).

**Ponto de partida real (2026-12-02).** O backoffice Angular e o app Flutter nascem como **protótipos navegáveis 100% mockados** — decisão registrada no ADR-0001 e detalhada na spec do backoffice mockado; `projects/mobile` já está scaffoldado nessa linha. Os contratos de dados desses mocks são o rascunho vivo do contrato da API real. Este plano não reescreve esse sequenciamento: o backend é construído em paralelo e converge com os clientes **por fatia**, substituindo repositórios mockados por clientes da API real sem reescrever telas — exatamente a substituibilidade que o ADR-0001 exige.

## 1. Decisões estruturais que orientam o plano

1. **Um backend, não um por cliente.** App Flutter e backoffice Angular consomem a mesma API. O que difere entre eles é granularidade de caso de uso e formato de leitura — resolvido com projeções por caso de uso dentro da API, não com serviços separados. A regra mais crítica do sistema (autorização por organização/unidade/departamento/vigência) existe uma única vez. Simétrico à decisão de backoffice único do ADR-0001.
2. **Monólito modular com hexagonal nas bordas.** Módulos por domínio com fronteiras verificadas por testes de arquitetura; ports & adapters apenas onde há substituibilidade real: provedor de identidade (Firebase hoje, Keycloak possível), storage de arquivos (R2), notificações e configuração ministerial. Sem camadas concêntricas rígidas nem modelo de domínio separado do modelo JPA — as entidades carregam os invariantes.
3. **API e worker como processos separados compartilhando um jar de módulos.** Duas aplicações Spring Boot que compartilham contratos e operações de domínio, sem código duplicado.
4. **Contrato primeiro, convergência por fatia.** O OpenAPI de `/api/v1` é a espinha compartilhada: nasce dos contratos de dados dos mocks, gera os clientes TypeScript e Dart, e cada fatia vertical do backend troca um repositório mockado pelo real.
5. **Fatias verticais, nunca camadas horizontais.** Cada fase entrega uma jornada utilizável atravessando banco, API, contrato e ao menos um cliente. Não existe fase "construir todo o banco" ou "construir toda a API" sem consumidor.
6. **A primeira jornada é a da spec:** cadastro no painel → escala publicada → confirmação no app → pendência atualizada, com duas igrejas fictícias. Critérios: resposta única após repetição, isolamento entre unidades e funcionamento durante falha de e-mail.
7. **Capacidades de plataforma são projetadas desde o início.** Comunicação direta, feed/interações, compartilhamento de recursos, Bíblia/Harpa, IA assistiva, transmissão/mídia, pagamentos, exportação contábil e operação com conexão instável não viram produtos completos no primeiro ciclo, mas recebem portas, restrições, decisões pendentes e fatias mínimas de validação. “Não construir o produto completo agora” não pode significar ignorar a capacidade no modelo, no discovery ou no roadmap público.

## 2. Estrutura do monorepo

Reconciliado com o que já existe (`projects/mobile` e `projects/admin`). A nomenclatura canônica de artefatos é `projects/`; a spec de alto nível já usa essa convenção.

```text
koinonia/
├── projects/
│   ├── admin/                      Angular — painel gestão + páginas públicas (mock navegável, ADR-0001)
│   ├── mobile/                     Flutter — app de membros (já scaffoldado, nasce mockado)
│   └── backend/
│       ├── pom.xml                 parent Maven — BOM Spring Boot, Java 25
│       ├── modules/                UM jar com todos os módulos de domínio
│       ├── api/                    aplicação bootável HTTP (depende de modules)
│       └── worker/                 aplicação bootável de jobs (depende de modules)
├── contracts/
│   └── openapi/                    especificação versionada de /api/v1
├── packages/
│   ├── api-client/                 clientes TypeScript e Dart gerados do contrato
│   └── config-ministerio/          pacotes versionados por instância (Belém é o primeiro;
│                                   nenhum valor específico entra em projects/backend/modules)
├── db/
│   ├── migrations/                 SQL Flyway em sequência única, prefixo do módulo no nome
│   └── fixtures/                   carga fictícia de unidades + segunda config ministerial
├── infra/
│   └── compose/                    api, worker, db, cloudflared
├── ops/                            runbooks de deploy, recuperação e suporte
├── design-system/                  tokens — consome admin e mobile
└── docs/                           documentação existente
```

**Por que um único jar de módulos e não um módulo Maven por domínio.** A fronteira entre domínios é garantida por testes de arquitetura (ArchUnit + Spring Modulith) na CI, com custo zero de build. Módulo Maven por domínio só se justifica quando um domínio precisar de ciclo de release ou deploy independente — aí a extração é barata porque as fronteiras já estavam sendo verificadas.

**Nota sobre fixtures.** Hoje existem duas fontes de dados fictícios convergentes: as fixtures dos mocks (TypeScript/Dart, efêmeras, para validação de navegação) e as fixtures de banco (`db/fixtures`, persistentes, para a jornada real). Elas não precisam ser idênticas, mas devem compartilhar a mesma estrutura institucional fictícia — mesmo setor, mesmas igrejas — para que a transição mock→real não confunda os validadores.

## 3. Modularização interna do backend

### 3.1 Mapa de módulos

```text
projects/backend/modules/src/main/java/org/koinonia/
├── nucleo-comum/              tipos base, erros, auditoria, fila de jobs (outbox), eventos,
│                              política de audiência/visibilidade compartilhada
├── identidade-acesso/         contas de acesso, concessões, contexto institucional,
│                              verificação de sessão — M01/F02
├── estrutura-institucional/   organização raiz, unidades, tipos de unidade, relações com
│                              vigência, hierarquia — M01/F01
├── pessoas/                   cadastro, família/responsáveis, vínculos com vigência,
│                              movimentações — M02/F03, base de F04
├── grupos-escalas/            departamentos/grupos, participações, escalas, atribuições,
│                              respostas — M03/F09/F10
├── agenda-avisos/             eventos, recorrência, cancelamento, descoberta pública,
│                              avisos segmentados, ciência — M05/F14/F15, M06/F18
├── secretaria-documentos/     rotinas administrativas, solicitações, documentos e modelos
│                              — M02/F06/F07/F08 (entra na fase da rotina escolhida, D-0010)
├── importacao/                CSV, prévia, validação, duplicados, reversão de lote — M14/F33
├── indicadores/               pendências, cobertura, uso, completude — M09/F26
└── config-ministerial/        SPI de adaptação: tema, hierarquia homologada, vocabulário,
                               modelos documentais, recursos habilitados — núcleo de D-0011
```

**Nota de corte.** Agenda e avisos dividem um módulo porque compartilham o mesmo conceito central da seção 4.3 da concepção funcional — publicação com proprietário, editores, aprovadores e audiência — que mora em `nucleo-comum`. Se um dos dois crescer demais (caravanas, inscrições, transmissões), a costura de separação já está explícita nos pacotes internos `agenda` e `avisos`.

### 3.2 Anatomia de cada módulo

```text
grupos-escalas/
├── api/                       único pacote visível a outros módulos:
│                              interfaces de operações + eventos de domínio publicados
└── internal/
    ├── web/                   controllers REST + DTOs do contrato OpenAPI
    ├── app/                   application services: orquestram transação, autorização e casos de uso
    ├── domain/                entidades JPA com invariantes (modelo rico, sem camada separada)
    └── infra/                 repositórios Spring Data, consultas, adapters específicos
```

Disciplinas verificadas em teste de arquitetura:

- controller nunca acessa repositório — passa pelo application service;
- autorização é verificada **no application service**, não só no controller — o worker executa operações de domínio sem HTTP e precisa do mesmo controle de escopo;
- módulo não importa `internal/` de outro módulo: comunicação síncrona via interfaces do pacote `api/` do vizinho (preserva a atomicidade da transferência de membro), assíncrona via eventos para efeitos colaterais;
- nenhuma referência a `ADBelém`, `ADBELEMSP`, `--adb-*` ou domínios da instância fora de `config-ministerial` — a verificação automatizada exigida pela spec nasce aqui.

### 3.3 Ports & adapters (hexagonal só nas bordas reais)

| Porta (interface no núcleo/módulo) | Adapter inicial | Substituição prevista |
|---|---|---|
| `IdentityProviderPort` | Firebase Admin SDK | Keycloak, se a residência de dados nos EUA for recusada (spec §Identidade) |
| `ArquivoStoragePort` | Cloudflare R2 (API S3) | outro object storage S3-compatível |
| `NotificacaoPort` | e-mail/log transacional na Fase 1; evoluir o contrato para canal, template, preferência e deep link controlado | WhatsApp oficial/push como canais adicionais, mantendo caixa de avisos como referência |
| `ConfigMinisterialPort` | pacote Belém em `packages/config-ministerio` | qualquer ministério — a segunda config fictícia dos testes prova a substituibilidade |
| `PagamentoContribuicaoPort` | sandbox/provedor externo, sem dinheiro real no piloto | checkout, recorrência e conciliação de F24 quando homologados |
| `ExportacaoContabilPort` | layout CSV/planilha validado com tesouraria e contador | integração contábil ou API quando houver fornecedor definido |
| `ConteudoLicenciadoPort` | metadados, deep links e incorporação de provedores existentes | fontes licenciadas de Bíblia/Harpa, mídia e catálogo de pregações |
| `IAAssistivaPort` | desabilitada por feature flag; experimento com dados fictícios | provedor aprovado após limites de privacidade, revisão humana e finalidade |

O teste de adaptabilidade da spec vira simplesmente um segundo adapter de `ConfigMinisterialPort` carregado nos testes — prova de que o núcleo não depende de Belém.

### 3.4 Superfícies da API única

Separação por **ator/contexto**, não por cliente, no mesmo contrato `/api/v1`:

```text
/api/v1/publico/...     visitante, sem login — lista explícita de campos publicados
/api/v1/me/...          membro autenticado — minhas escalas, caixa de avisos, meu perfil
/api/v1/...             gestão — unidades, pessoas, escalas, documentos (escopo por concessão)
```

Compatibilidade: expand/contract; a CI verifica mudanças incompatíveis no OpenAPI e executa a jornada com o cliente anterior — versões móveis em circulação seguem suportadas na janela definida.

**Relação com os capabilities do mock.** O modelo de capabilities que o backoffice mockado calcula no cliente (papel + escopo + departamento + unidade + vigência) é exatamente o que o servidor passa a computar de verdade: a API devolve as concessões efetivas da conta no contexto, e o cliente troca o preset mockado pela resposta real sem mudar a navegação. O mock vira o teste de aceitação involuntário do contrato de capabilities.

### 3.5 Fluxo de dados transversal (exemplo canônico)

Confirmação de escala — o fluxo que a Fase 1 implementa:

```text
PUT /api/v1/escalas/{id}/atribuicoes/{id}/resposta
  → controller verifica token/sessão
  → application service: concessão vigente? revalida versão (concorrência otimista)
  → Atribuicao.confirmar() — invariante: uma resposta por atribuição
  → MESMA TRANSAÇÃO: resposta + auditoria + linha na fila de jobs   (outbox transacional)
  → commit → 200 — a secretaria já vê a confirmação

worker: SELECT ... FOR UPDATE SKIP LOCKED
  → NotificacaoPort envia e-mail → retenta falha transitória com a mesma chave
  → caixa de avisos permanece a referência se o e-mail falhar ou duplicar
```

Sem broker de mensageria no piloto: a fila é tabela no PostgreSQL gravada na transação do negócio.

## 4. Rastreabilidade: domínios e features → módulos de código

Escopo do piloto conforme PRD §6.2 e concepção §10.3. Features P1/P2 não entram como produtos completos antes da homologação do núcleo. Ao mesmo tempo, capacidades de plataforma que os concorrentes já transformaram em expectativa de mercado passam a ter **fatias mínimas, discovery e preparação arquitetural desde o início**, sem esperar o encerramento do núcleo administrativo. Tesouraria aparece no mock do backoffice para validação de navegação (spec do mock §2); backend financeiro real continua condicionado a homologação, fonte oficial e responsabilidade institucional.

| Domínio do produto | Features do piloto | Módulo de código | Fase |
|---|---|---|---|
| M01 estrutura e acesso | F01, F02 | `estrutura-institucional`, `identidade-acesso` | 1 |
| M02 cadastro | F03 | `pessoas` | 1 (mínimo), 2 (completo) |
| M14 implantação | F33 | `importacao` | 2 |
| M03 grupos e escalas | F09, F10 recortado | `grupos-escalas` | 1 |
| M05 agenda e descoberta | F14, F15 em lista | `agenda-avisos` (pacote `agenda`) | 3 |
| M06 comunicação | F18, base de F19 | `agenda-avisos` (pacote `avisos`) + app Flutter | 3, 4 |
| M09 indicadores | F26 básico | `indicadores` | 1 (pendência mínima), 4 |
| M02 rotina administrativa | F06/F07/F08 — uma, após D-0010 | `secretaria-documentos` | 5 |
| M14 segurança e continuidade | F34, F35 básico | transversal (`nucleo-comum` + ops) | 6 |
| Adaptação ministerial | restrição de desenho, D-0011 | `config-ministerial` | desde a 1 |

Os módulos M04/M07/M08/M10–M13/M15 **não recebem implementação completa** neste plano: tesouraria real, check-in infantil, pregadores, acervo editorial amplo, patrimônio, missões e operação comercial continuam condicionados à homologação do núcleo e às decisões institucionais. Isso não elimina as capacidades adjacentes abaixo, que entram como presença mínima controlada, experimento ou discovery.

| Capacidade adjacente | Presença mínima no primeiro ciclo | Limite explícito | Preparação arquitetural |
|---|---|---|---|
| WhatsApp e notificações | Um aviso transacional crítico — por exemplo publicação/alteração de escala ou mudança de status de solicitação — validado em sandbox ou por fallback de link controlado | Não é chat geral nem disparo em massa sem opt-in, templates e custo aprovados | `NotificacaoPort` multicanal, chave de idempotência, preferências, auditoria e caixa de avisos como referência |
| Chat/mensagens contextuais | Protótipo ou experimento restrito a um contexto operacional, como escala ou solicitação da secretaria | Não é chat aberto, rede social nem substituto do WhatsApp pessoal | Conversa vinculada a recurso/contexto, participantes por permissão, moderação, retenção e auditoria |
| Feed/interações sociais | Feed institucional formado por avisos, agenda e conteúdos; avaliar reações/comentários em experimento controlado | Não é rede social aberta nem canal sem moderação | Publicações já possuem proprietário, audiência e vigência; interações precisam de moderação e finalidade |
| Marketplace/compartilhamento | Catálogo interno e curado de kits/recursos entre igrejas, começando por reutilização de material real | Não é marketplace público, de profissionais ou de cachês | Curadoria, autoria, licença/autorização, publicação por audiência e rastreabilidade |
| Transmissão e mídia | Centralizar transmissão existente por link/incorporação e catálogo mínimo de conteúdos oficiais | Não é infraestrutura própria de vídeo nem armazenamento pesado irrestrito | Metadados de conteúdo, provedor externo, audiência, validade, direitos de uso e limites de storage |
| Bíblia/Harpa | Referências e deep links para fontes autorizadas; avaliar licenciamento antes de qualquer catálogo interno | Não copiar, raspar ou redistribuir conteúdo protegido como se fosse próprio | `ConteudoLicenciadoPort`, fonte, versão, licença, autoria e restrições de exibição |
| IA assistiva | Experimento privado de apoio a estudo/sermão com dados fictícios e revisão humana | Não avalia fé, disciplina, contribuições, risco de afastamento nem decide atendimento pastoral | `IAAssistivaPort` desabilitada por feature flag, provedor configurável, logs mínimos e bloqueio de dados sensíveis |
| Pagamentos e contabilidade | Sandbox de contribuição/pagamento, webhook simulado e layout de exportação contábil validado com tesouraria/contador | Não movimenta dinheiro real nem substitui contabilidade sem homologação | `PagamentoContribuicaoPort`, `ExportacaoContabilPort`, valores em centavos, idempotência e conciliação |
| Operação com conexão instável | Cache de conteúdo público, rascunho seguro e retomada explícita em uma jornada do membro | Não é sincronização offline universal nem confirmação local de ação crítica | Estados pendentes, versão/concorrência, chaves de idempotência e política de conflito por rotina |

A Trilha P da seção 6 operacionaliza essas fatias. Cada uma precisa produzir evidência de uso, custo, risco e decisão — continuar, integrar, adiar ou descartar — antes de virar compromisso de produto completo.

## 5. Modelo de dados inicial

Mínimo para as fases 1–3; cada tabela pertence a um módulo e carrega `organizacao_id` ou herda a fronteira por chave estrangeira. Os nomes alinham com as entidades mockadas da spec do backoffice (§6 daquele documento) para a transição ser mecânica.

| Tabela | Módulo dono | Campos essenciais |
|---|---|---|
| `organizacao` | estrutura | id, nome exibido, config ativa |
| `unidade` | estrutura | id, organização, tipo (config), nome, endereço, situação |
| `relacao_unidade` | estrutura | organização, origem, destino, tipo, vigência — hierarquia temporal |
| `pessoa` | pessoas | id, dados mínimos, contatos, identificador externo de importação |
| `vinculo` | pessoas | pessoa, unidade, categoria, vigência, situação — com histórico |
| `familia_responsavel` | pessoas | pessoa, responsável, tipo — fase 2 |
| `conta_acesso` | identidade | uuid interno, uid do provedor, projeto Firebase, pessoa (opcional antes do login) |
| `concessao` | identidade | conta, unidade, departamento, papel/ação, vigência |
| `grupo` | grupos | unidade, tipo de departamento (config), nome local |
| `participacao` | grupos | pessoa, grupo, função no grupo, vigência |
| `escala` / `atribuicao` / `resposta` | grupos | evento/data, participante, função, versão, resposta única idempotente |
| `evento` | agenda | unidade organizadora, data, local, origem, recorrência/exceção configurável no modelo-alvo da SPEC-F14, visibilidade, cancelamento |
| `aviso` / `ciencia_aviso` | agenda | audiência segmentada, validade, confirmação de ciência quando exigida |
| `job` | nucleo-comum | tipo, chave de idempotência, payload, tentativas, expiração — fila do worker |
| `auditoria_evento` | nucleo-comum | ator, contexto, referência, horário, resultado — sem conteúdo sensível |
| `lote_importacao` / `item_importacao` | importacao | origem, prévia, estado, duplicados candidatos, reversão — fase 2 |
| `documento` / `solicitacao` | secretaria | fase 5, conforme rotina escolhida |

**Revisão de domínio em 2026-12-05.** A SPEC-F14 tornou insuficiente a simplificação inicial de `evento.recorrencia` (`NENHUMA`/`SEMANAL`/`MENSAL`). Antes de evoluir a agenda para o modelo-alvo, abrir spec técnica/migração para grade de programação, regras de recorrência, séries temáticas, sessões e exceções. Eventos avulsos/simples já implementados podem permanecer como compatibilidade, mas não devem ser tratados como modelo definitivo.

A Trilha P não exige antecipar um modelo completo de módulos futuros, mas algumas extensões mínimas devem entrar junto com suas fatias: preferência/opt-in e envio de notificação por canal para P2; conteúdo externo com provedor, fonte, licença, audiência e validade para P3/P6; intenção de pagamento/webhook e layout de exportação apenas em sandbox para P5; interação contextual vinculada a recurso, audiência e moderação para P7. Bíblia/Harpa e mídias licenciadas são representadas por referência e metadados, não por cópia de obra protegida.

Flyway em sequência única — **implementado em `projects/backend/modules/src/main/resources/db/migration/`** (as migrações viajam no jar dos módulos e o Flyway roda dentro das aplicações, sem montagem de SQL no compose; a estrutura `db/migrations` na raiz não é usada), descrição prefixada pelo módulo (`V007__estrutura_relacao_unidade.sql`); Hibernate em modo validate. Configuração ministerial versionada fora das migrações do núcleo — migrações nunca dependem de dados Belém.

## 6. Fases de implementação

As fases do backend correm **em paralelo** às fases dos mocks (spec do backoffice mockado §10) e convergem nos pontos marcados com ⇄. A ordem dos mocks não precisa esperar o backend; o backend não espera o mock terminar.

### Fase 0 — Fundação do backend e da esteira

**Objetivo:** qualquer mudança futura entra por uma esteira única e verificada.

- [ ] `projects/backend`: Maven parent Java 25 / Spring Boot 4 com `modules`, `api`, `worker` compilando vazios
- [ ] contrato OpenAPI inicial de `/api/v1` derivado dos contratos de dados dos mocks + geração dos clientes TS/Dart na CI
- [ ] Compose local: `db`, `api`, `worker`; job Flyway executando migração inicial vazia
- [ ] testes de arquitetura ArchUnit/Modulith com as regras da §3.2 falhando corretamente quando violadas (teste do teste)
- [ ] CI: compila os três projetos, testes unitários, Testcontainers com PostgreSQL real, verificação de compatibilidade OpenAPI, verificação anti-hardcode Belém
- [ ] **ADR-0002** — backend único e monólito modular (simétrico ao ADR-0001); **ADR-0003** — hexagonal pragmático nas bordas; ambos registrados no decision log
- [ ] atualizar a tabela de artefatos da spec de alto nível para a nomenclatura `projects/`

**Critério de saída:** CI verde com a jornada vazia; imagens `api`/`worker` sobem no Compose.

### Fase 1 — Walking skeleton: a primeira jornada técnica

**Objetivo:** provar cadastro no painel → escala publicada → confirmação no app → pendência atualizada, com duas igrejas fictícias. É a primeira entrega técnica da spec de alto nível.

Backend:
- [ ] migrações das tabelas da fase 1 (ver §5) + fixtures de banco alinhadas à estrutura fictícia dos mocks
- [ ] `identidade-acesso`: verificação de ID token/sessão Firebase, conta com UUID interno, concessões, contexto institucional explícito, endpoint de capabilities efetivas ⇄
- [ ] `estrutura-institucional`: árvore mínima organização → setor → igrejas; Sede Setorial como unidade local com função adicional, sem duplicar cadastro
- [ ] `pessoas`: cadastro mínimo pela API (sem importação ainda)
- [ ] `grupos-escalas`: criar grupo, escala manual, publicar, confirmar/recusar — idempotente, concorrência otimista, alerta de conflito sem revelar compromisso privado
- [ ] `nucleo-comum`: outbox + worker de e-mail com retentativa por chave; auditoria mínima
- [ ] `indicadores`: projeção mínima de pendências (o que a secretaria vê ao fim da jornada)

Convergência com os clientes ⇄:
- [ ] `projects/mobile`: troca do repositório mockado de escalas pelo cliente real — login Firebase, "minhas escalas", confirmar presença; avaliação documentada do Flutter Web alimenta D-0009
- [ ] `projects/admin`: troca dos repositórios mockados de pessoas/escalas/pendências pelos reais nas telas da jornada — as demais áreas continuam mockadas atrás do selo de dados fictícios

Testes da jornada (os três critérios da spec):
- [ ] repetir a mesma confirmação mantém uma única resposta
- [ ] conta da igreja A não lê nem escreve na igreja B — teste de isolamento automatizado
- [ ] falha do e-mail não bloqueia nem desfaz a confirmação; caixa de avisos como referência
- [ ] segunda config ministerial fictícia roda os mesmos testes sem alterar núcleo

**Critério de saída:** jornada demonstrável ponta a ponta deployada na VPS atrás do Cloudflare Tunnel, com os três critérios verificados em CI e em ambiente.

### Fase 2 — Cadastro completo e implantação assistida (F03 + F33)

- [ ] `pessoas`: família/responsáveis legais, contatos, vínculo com vigência completo; família não implica permissão de acesso
- [ ] `importacao`: modelo CSV, upload para R2 via `ArquivoStoragePort`, prévia, validação por campo, candidatos a duplicado (homônimos sem fusão automática), conferência de amostra, aprovação, reversão de lote preservando alterações legítimas posteriores
- [ ] chaves de origem estáveis para reprocessamento sem duplicação
- [ ] ⇄ `projects/admin`: importação assistida e revisão de cadastro passam a usar a API real
- [ ] especificar convivência/fonte oficial conforme D-0004 antes de qualquer dado real

**Critério de saída:** carga fictícia de duas unidades importada com amostra conferida e aprovada; lote revertível; divergências reportadas com proveniência.

### Fase 3 — Agenda, descoberta e avisos (F14 + F15 em lista + F18)

- [ ] `agenda`: evento com organizador, data, local, grade/recorrência configurável, exceções e séries conforme SPEC-F14, cancelamento que se propaga; publicação ministerial referenciada pelas unidades, nunca recopiada
- [ ] visibilidade por audiência (privada, equipe, igreja, conjunto de igrejas, setor, ministério, pública) usando a política de `nucleo-comum`
- [ ] descoberta por lista (bairro/setor/data) — projeção pública com whitelist explícita de campos em `/api/v1/publico`
- [ ] `avisos`: publicação segmentada, validade, caixa de avisos, ciência explícita quando exigida, link compartilhável
- [ ] ⇄ backoffice e mobile: agenda e avisos reais; páginas públicas do backoffice consomem `/api/v1/publico`

**Critério de saída:** evento ministerial publicado uma vez e referenciado; cancelamento propaga; aviso importante com confirmação de ciência medida; visitante consulta horários sem login.

### Fase 4 — Experiência do membro e indicadores (F19 + F26 básico)

- [ ] `projects/mobile`: navegação Início / Agenda / Meus grupos / Serviços / Perfil completa sobre dados reais; conteúdo público por link sem instalação
- [ ] `indicadores`: cadastro por unidade, cobertura de uso, eventos e pendências — sempre com origem, data de atualização e completude sinalizada; grupos pequenos com risco de reidentificação ocultados
- [ ] ⇄ visão SEDE no backoffice: pendências entre unidades e consolidados autorizados, sem acesso irrestrito a fichas individuais
- [ ] coleta das métricas de uso útil definidas no PRD §11

**Critério de saída:** coordenador de setor acompanha pendências sem abrir fichas não autorizadas (teste de isolamento); indicadores mostram completude em vez de aparentar precisão.

### Trilha P — Capacidades de plataforma desde o início

**Objetivo:** impedir que chat/comunicação direta, interações sociais, compartilhamento de recursos, Bíblia/Harpa, IA assistiva, transmissão/mídia, pagamentos, contabilidade e operação com conexão instável sejam tratados como omissões. A preparação de contratos começa já na Fase 1 pela Trilha E do plano de fechamento; os experimentos e fatias desta Trilha P correm em paralelo às Fases 3–6. Em nenhum caso essas capacidades viram produtos completos nem bloqueiam a homologação do núcleo.

- [ ] **P1. Discovery paralelo:** levantar uso atual, expectativa, custo, licenças, riscos e responsáveis para cada capacidade; alimentar as decisões D-0024 a D-0029.
- [ ] **P2. WhatsApp transacional:** provar um aviso crítico em sandbox ou fallback de link controlado, medindo opt-in, entrega, custo, responsável editorial e utilidade real; caixa de avisos continua como referência.
- [ ] **P3. Transmissão e mídia mínima:** publicar uma transmissão existente por link/incorporação e um pequeno catálogo de conteúdos oficiais, com fonte, validade, público e autorização explícitos.
- [ ] **P4. Offline essencial:** implementar ou prototipar cache de conteúdo público, rascunho seguro e retomada explícita em uma jornada do membro; ações críticas só são confirmadas após resposta do servidor.
- [ ] **P5. Pagamentos e contabilidade em sandbox:** validar provedor, webhook idempotente, conciliação simulada, valores em centavos e layout de exportação contábil com tesouraria/contador; nenhum valor real sem homologação.
- [ ] **P6. Bíblia/Harpa por integração licenciada:** validar fontes, licenças e deep links antes de exibir conteúdo; referências bíblicas podem existir sem armazenar obra protegida.
- [ ] **P7. Mensagens contextuais, feed e compartilhamento:** prototipar interação restrita em escala/solicitação, feed institucional e catálogo curado de kits/recursos entre igrejas; medir moderação e utilidade antes de qualquer abertura.
- [ ] **P8. IA assistiva com guarda-rails:** experimento privado, com dados fictícios, fontes citadas, revisão humana e bloqueio de dados sensíveis; proibido avaliar fé, disciplina, doações ou risco de afastamento.
- [ ] **P9. Decisão por capacidade:** ao final do piloto, registrar para cada item: continuar, integrar, adiar ou descartar; custo recorrente; risco; responsável; métrica observada.

**Critério de saída:** cada capacidade possui evidência de discovery, protótipo/fatia mínima ou spike técnico, decisão registrada e impacto arquitetural incorporado ao contrato ou às portas. Nenhuma fatia usa dados sensíveis, dinheiro real ou conteúdo protegido sem autorização.

### Fase 5 — Rotina administrativa ponta a ponta (após D-0010)

- [ ] escopo depende da rotina escolhida com a secretaria; transferência entre igrejas (F07) é a candidata documentada — e o fluxo de aprovação/devolução já simulado no mock (spec do mock §7.1) vira especificação de comportamento
- [ ] se transferência: fluxo de estados homologado, deliberação e alteração de vínculos atômicas preservando histórico, conjunto mínimo compartilhado com proveniência, sem notas pastorais, comprovante e confirmação de recebimento
- [ ] se documentos (F06 recortado): 2–3 modelos validados do pacote ministerial, PDF, numeração, histórico, controle de versões obsoletas
- [ ] `secretaria-documentos` recebe sua primeira implementação nesta fase — não antes (YAGNI enquanto D-0010 está pendente)

**Critério de saída:** rotina executada ponta a ponta sem planilha paralela; tempo por solicitação medido contra a linha de base.

### Fase 6 — Hardening operacional e homologação (F34 + F35 básico)

- [ ] pgBackRest com cópia de base e WAL cifrados fora da VPS; cópia independente dos objetos R2 com manifesto
- [ ] **ensaio de restauração isolado** com e-mail suspenso, verificando login/MFA, escopos, escalas, auditoria e anexos — medir contra a hipótese RPO 24h / RTO 4h
- [ ] alertas: indisponibilidade externa da API/login, latência, CPU/memória, conexões do banco, idade da fila, idade do último ponto recuperável
- [ ] revisão da matriz de acesso (D-0007); suporte com concessão individual, temporária e auditável
- [ ] operação leve: páginas leves, estados offline claros, sem confirmação local do que exige consistência imediata
- [ ] `ops/runbook-operacao.md` + checklist de `docs/05-implantacao` completo

**Critério de saída:** restauração ensaiada e conferida; nenhum acesso indevido nos testes entre unidades/papéis — incidente crítico bloqueia expansão, como na métrica de homologação.

## 7. Estratégia de testes

| Camada | O que cobre | Ferramenta |
|---|---|---|
| Unidade | invariantes de domínio (resposta única, vigência de vínculo, transições de estado) | JUnit, sem Spring |
| Arquitetura | fronteiras de módulo, autorização no application service, anti-hardcode Belém | ArchUnit + Spring Modulith |
| Integração | repositórios, transações, fila/outbox, isolamento entre unidades | Testcontainers com PostgreSQL real |
| Contrato | compatibilidade OpenAPI, cliente anterior contra API nova | verificação na CI |
| Jornada | cadastro → escala → confirmação → pendência, login, falha de e-mail | Playwright (backoffice) + teste de integração da API |
| Adaptabilidade | segunda config ministerial fictícia: tema, vocabulário e hierarquia mudam sem tocar o núcleo | mesmo conjunto, outro adapter |

Dados sempre fictícios. Nenhum teste depende de serviço externo real — adapters de Firebase/R2/e-mail têm implementações de teste atrás das portas.

## 8. Decisões pendentes que afetam este plano

| Decisão | Impacto no plano | Como o plano convive com a pendência |
|---|---|---|
| D-0004 fonte oficial por domínio | Fase 2 não importa dados reais sem ela | importação é construída e provada com dados fictícios |
| D-0007 matriz de acesso sensível | Fase 6 | papéis prontos do MVP da F02 cobrem o piloto |
| D-0009 Flutter Web/lojas/ADBELEMSP | canal do app | a jornada usa o que houver; backend não muda — é a mesma API |
| D-0010 rotina do piloto | Fase 5 inteira | `secretaria-documentos` só é implementado depois da escolha |
| D-0011 configuração × extensão × fork | desenho de `config-ministerial` | SPI + pacote versionado + teste de adaptabilidade servem aos três cenários |
| D-0001/D-0002 estrutura e campos | modelo de `relacao_unidade` | tipos de unidade e vínculos vêm de configuração homologada, não de enum do núcleo |
| D-0012 (registrada) | convergência mock→real | contratos de dados do mock como rascunho do OpenAPI; substituição por fatia |
| D-0024 canais de comunicação | Trilha P2/P7 e evolução de F18 | começa com fallback/sandbox e caixa de avisos; WhatsApp oficial/chat só após decisão |
| D-0025 licenciamento de Bíblia/Harpa/mídia | Trilha P3/P6 e evolução de F20/F41 | deep links e metadados primeiro; conteúdo protegido só com licença |
| D-0026 pagamentos/exportação contábil | Trilha P5 e futuro M08 | sandbox e layout validado sem dinheiro real nem substituição da contabilidade |
| D-0027 limites de IA assistiva | Trilha P8 e futuro F40 | experimento fictício, revisão humana e bloqueio de dados sensíveis antes de qualquer uso real |
| D-0028 offline por rotina | Trilha P4 e F35 | offline essencial por jornada; nada de sincronização universal ou confirmação crítica local |
| D-0029 interações sociais/marketplace | Trilha P7 e roadmap M13 | interação contextual e catálogo curado antes de rede social ou marketplace aberto |

## 9. O que este plano não faz

- não implementa produtos completos fora do núcleo homologado: tesouraria real, infantil, pregadores, acervo editorial amplo, patrimônio, missões, operação comercial, chat geral, rede social aberta, marketplace público, Bíblia/Harpa próprias, IA pastoral decisória, streaming próprio, contabilidade completa ou sincronização offline universal;
- inclui, porém, fatias mínimas e spikes da Trilha P para que essas capacidades sejam avaliadas desde o início sem virar compromisso irreversível;
- não movimenta dinheiro real, não copia conteúdo protegido, não usa dados sensíveis em IA e não confirma offline ações que exigem consistência imediata;
- não duplica o plano das fases do backoffice mockado nem do mobile, que têm especificação própria — este plano cobre o backend, os pontos de convergência e as portas necessárias às capacidades adjacentes;
- não cria microserviços, BFF por cliente, broker de mensageria nem banco de grafos — os gatilhos para reavaliar estão na spec e no inventário de crescimento;
- não presume acesso ao ADBELEMSP nem dados reais antes das autorizações;
- não fixa metas numéricas antes da medição do piloto (PRD §4).

## 10. Próximo passo

Validar este plano e, na sequência, concluir a Fase 1 conforme o [plano de fechamento da Fase 1](2026-12-03-plano-fechamento-fase1.md) — ADR-0002 e ADR-0003 já estão registrados. Cada fase seguinte do núcleo só começa com o critério de saída da anterior verificado — fases do núcleo não se sobrepõem. As exceções controladas são as trilhas de cliente (backoffice/mobile), que convergem nos pontos marcados com ⇄, e a Trilha P, que roda em paralelo com escopo de discovery, spike ou fatia mínima, sem alterar os critérios de saída do núcleo.
