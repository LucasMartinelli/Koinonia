# Plano de implementação — backend modular e primeira jornada do Koinonia

> **Status:** proposta para validação
> **Data:** 2026-12-02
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
6. **A primeira jornada é a da spec:** cadastro no painel → escala publicada → confirmação no app → pendência atualizada, com duas congregações fictícias. Critérios: resposta única após repetição, isolamento entre unidades e funcionamento durante falha de e-mail.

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

**Nota sobre fixtures.** Hoje existem duas fontes de dados fictícios convergentes: as fixtures dos mocks (TypeScript/Dart, efêmeras, para validação de navegação) e as fixtures de banco (`db/fixtures`, persistentes, para a jornada real). Elas não precisam ser idênticas, mas devem compartilhar a mesma estrutura institucional fictícia — mesmo setor, mesmas congregações — para que a transição mock→real não confunda os validadores.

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
| `NotificacaoPort` | e-mail transacional | push/WhatsApp oficial em ondas futuras |
| `ConfigMinisterialPort` | pacote Belém em `packages/config-ministerio` | qualquer ministério — a segunda config fictícia dos testes prova a substituibilidade |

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

Escopo do piloto conforme PRD §6.2 e concepção §10.3. Features P1/P2 ficam no catálogo — os módulos já nascem com lugar para elas, mas **nada de P1 entra antes da homologação do piloto**. Tesouraria aparece no mock do backoffice para validação de navegação (spec do mock §2), mas **não recebe backend** neste plano.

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

Fora do primeiro corte (concepção §10.5): tesouraria real, check-in infantil, pregadores, acervo/kits, patrimônio, missões, operação comercial. Os módulos M04/M07/M08/M10–M13/M15 **não recebem código** neste plano.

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
| `evento` | agenda | unidade organizadora, data, local, recorrência simples, visibilidade, cancelamento |
| `aviso` / `ciencia_aviso` | agenda | audiência segmentada, validade, confirmação de ciência quando exigida |
| `job` | nucleo-comum | tipo, chave de idempotência, payload, tentativas, expiração — fila do worker |
| `auditoria_evento` | nucleo-comum | ator, contexto, referência, horário, resultado — sem conteúdo sensível |
| `lote_importacao` / `item_importacao` | importacao | origem, prévia, estado, duplicados candidatos, reversão — fase 2 |
| `documento` / `solicitacao` | secretaria | fase 5, conforme rotina escolhida |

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

**Objetivo:** provar cadastro no painel → escala publicada → confirmação no app → pendência atualizada, com duas congregações fictícias. É a primeira entrega técnica da spec de alto nível.

Backend:
- [ ] migrações das tabelas da fase 1 (ver §5) + fixtures de banco alinhadas à estrutura fictícia dos mocks
- [ ] `identidade-acesso`: verificação de ID token/sessão Firebase, conta com UUID interno, concessões, contexto institucional explícito, endpoint de capabilities efetivas ⇄
- [ ] `estrutura-institucional`: árvore mínima organização → setor → congregações; sede setorial como unidade local com função adicional, sem duplicar cadastro
- [ ] `pessoas`: cadastro mínimo pela API (sem importação ainda)
- [ ] `grupos-escalas`: criar grupo, escala manual, publicar, confirmar/recusar — idempotente, concorrência otimista, alerta de conflito sem revelar compromisso privado
- [ ] `nucleo-comum`: outbox + worker de e-mail com retentativa por chave; auditoria mínima
- [ ] `indicadores`: projeção mínima de pendências (o que a secretaria vê ao fim da jornada)

Convergência com os clientes ⇄:
- [ ] `projects/mobile`: troca do repositório mockado de escalas pelo cliente real — login Firebase, "minhas escalas", confirmar presença; avaliação documentada do Flutter Web alimenta D-0009
- [ ] `projects/admin`: troca dos repositórios mockados de pessoas/escalas/pendências pelos reais nas telas da jornada — as demais áreas continuam mockadas atrás do selo de dados fictícios

Testes da jornada (os três critérios da spec):
- [ ] repetir a mesma confirmação mantém uma única resposta
- [ ] conta da congregação A não lê nem escreve na congregação B — teste de isolamento automatizado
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

- [ ] `agenda`: evento com organizador, data, local, recorrência simples, cancelamento que se propaga; publicação ministerial referenciada pelas unidades, nunca recopiada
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

### Fase 5 — Rotina administrativa ponta a ponta (após D-0010)

- [ ] escopo depende da rotina escolhida com a secretaria; transferência entre congregações (F07) é a candidata documentada — e o fluxo de aprovação/devolução já simulado no mock (spec do mock §7.1) vira especificação de comportamento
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

## 9. O que este plano não faz

- não implementa nenhum módulo fora do corte do piloto (tesouraria real, infantil, pregadores, acervo, patrimônio, missões, comercial) — a tesouraria existe apenas no mock, para validação de navegação;
- não duplica o plano das fases do backoffice mockado nem do mobile, que têm especificação própria — este plano cobre o backend e os pontos de convergência;
- não cria microserviços, BFF por cliente, broker de mensageria nem banco de grafos — os gatilhos para reavaliar estão na spec e no inventário de crescimento;
- não presume acesso ao ADBELEMSP nem dados reais antes das autorizações;
- não fixa metas numéricas antes da medição do piloto (PRD §4).

## 10. Próximo passo

Validar este plano e, na sequência: (1) escrever ADR-0002 e ADR-0003; (2) iniciar a Fase 0. Cada fase seguinte só começa com o critério de saída da anterior verificado — fases não se sobrepõem, exceto as trilhas de cliente (backoffice/mobile) que convergem nos pontos marcados com ⇄ dentro de cada fase.
