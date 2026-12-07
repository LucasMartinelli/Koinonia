# SPEC TÉCNICA E PLANO — Backoffice mockado

> **Camada:** especificação técnica e plano de construção  
> **Status:** em validação  
> **Specs/documentos relacionados:** [ADR-0001](../../04-decisoes/adr-0001-backoffice-unico-modular.md) · [ADR-0004](../../04-decisoes/adr-0004-primeng-adapter-tokens.md) · [PRD](../../02-produto/prd-plataforma-integrada.md) · [Concepção funcional](../../02-produto/concepcao-funcional-consolidada.md) · [Arquitetura do MVP](./spec-tecnica-arquitetura-alto-nivel-mvp.md) · [Design system](../../../DESIGN.md)  
> **Responsável:** a definir  
> **Última atualização:** 2026-12-03

## Estado de implementação — 2026-12-03

Existe uma primeira implementação navegável em `projects/admin`, cobrindo as fases 0–7: shell, perfis, capabilities, acesso negado simulado, recorte por unidade/subárvore, contrato `GestaoDataRepository`, implementação mockada, home por perfil, pessoas, solicitações, documentos, agenda, grupos, escalas, avisos, tesouraria, unidades, acessos, relatórios e configuração ministerial. As cinco jornadas prioritárias da seção 7 estão implementadas de ponta a ponta na simulação:

1. **Secretaria (7.1):** a ficha da pessoa lista solicitações e documentos vinculados e permite iniciar solicitação com formulário validado; o trâmite cai pendente na fila, a devolução exige motivo (registrado na solicitação) e a aprovação de tipo documental emite o documento correspondente — a home reflete a contagem de pendências.
2. **Contexto múltiplo (7.2):** preset de papéis acumulados, menu por capabilities, departamento visível no shell quando aplicável e estado de acesso não autorizado por URL.
3. **Escalas (7.3):** detalhe da escala com atribuições do mesmo evento, publicação de rascunho, confirmação e substituição escolhendo participante ativo do recorte (mesma unidade primeiro).
4. **Tesouraria (7.4):** filtros por período e categoria, criação validada, confirmar/conciliar e estornar em memória (estornado sai dos totais), painel e prestação de contas computados das fixtures com completude por unidade.
5. **Acessos (7.5):** concessão com seleção de pessoa das fixtures, prévia ao vivo de como o menu da pessoa mudaria por papel, distinção explícita entre cargo eclesiástico e papel de software, alerta para sensibilidade restrita e trilha fictícia de auditoria registrando concessões, revogações, aprovações, devoluções e estornos.

Numa segunda rodada de robustecimento, os fluxos passaram a exercitar explicitamente a hierarquia **sede → sedes regionais (setoriais) → igrejas**:

1. **Hierarquia e recorte:** a página de unidades virou uma árvore com contagens agregadas derivadas das fixtures (pessoas da unidade, pessoas na subárvore, eventos, lançamentos) e marcação do recorte atual; as fixtures incluem duas sedes regionais, quatro igrejas — três delas na mesma regional, exercitando a agregação — e um segundo setor sem movimento.
2. **Secretaria entre igrejas:** solicitações do tipo carta de transferência exigem unidade de destino e, ao serem aprovadas, **movem a pessoa para a igreja de destino** em memória (com trilha de auditoria); a página de pessoas ganhou importação simulada em lote, com prévia de registros válidos, duplicados e inválidos antes de confirmar.
3. **Calendário:** a agenda virou uma grade mensal navegável (mês anterior/seguinte) com eventos por dia, destaque do dia corrente fictício, criação validada de evento e detalhe mostrando as escalas vinculadas do recorte.
4. **Tesouraria entre unidades:** repasse simulado sede regional → igreja gera o **par de lançamentos** saída/entrada em memória; a prestação de contas virou máquina de estados por unidade (aberta → enviada → homologada), com fechamento bloqueado enquanto houver pendências de conciliação e homologação registrada na trilha.

Numa terceira rodada, o mock ganhou as capacidades transversais da seção 8 e cockpit operacional:

1. **Simulação de condições de carregamento:** seletor “Simulação” no shell com quatro modos — normal, rede lenta (skeleton com shimmer por 1,4s de latência fictícia), erro de carregamento (coleções indisponíveis + banner `role="alert"` com “Tentar novamente”) e recorte vazio (coleções vazias exercitando os `@empty` das tabelas). A porta central fica no repositório mockado; o reset restaura o modo normal.
2. **Paleta de comando funcional:** o campo “Buscar ou comandar ⌘K” deixou de ser decorativo — abre por botão ou atalho, filtra páginas permitidas pelo perfil, pessoas do recorte e ações rápidas (redefinir, simular modos), com Enter executando o primeiro resultado e Esc fechando.
3. **Home como cockpit:** painéis computados “Exige atenção no recorte” (solicitações pendentes, escalas sem confirmação/em substituição, lançamentos por conciliar, prestações abertas, avisos com ciência baixa — cada um com link) e “Próximos 7 dias” derivados das fixtures.
4. **Edição de lançamento:** linhas da tesouraria ganharam edição simulada de descrição, categoria e valor (tipo/unidade/data permanecem; estornado não edita), registrada na trilha.

Numa quarta rodada, o mock ganhou as soluções transversais de autenticação, comunicação e erros:

1. **Autenticação simulada:** página `/entrar` fora do shell com seleção de perfil (deixando explícito que na implementação real o perfil viria do servidor), botão “Sair” no shell, guarda de rota redirecionando não autenticados, sessão expirada acionável pela paleta com aviso específico no login, e **sessão persistida em sessionStorage** — sobrevive a reloads da aba como uma sessão real e recomeça autenticada em aba nova.
2. **Avisos robustos:** criação validada (título, audiência, unidade de alcance, data) com alcance por subárvore, detalhe com barra de ciência, destinatários estimados das fixtures e projeção determinística de ciência por unidade; registro de ciência incremental.
3. **Feedback centralizado:** `FeedbackService` com toasts empilhados (sucesso/erro/info, auto-dismiss, dispensáveis) emitidos por todas as mutações via porta `notify` do repositório.
4. **Falha simulada de escrita:** no modo erro de carregamento, **todas as 20 mutações são bloqueadas** antes de aplicar e emitem toast de falha — o caminho infeliz cobre escrita, não só leitura.
5. **Rota inválida:** página “não encontrada” dentro do shell, distinta do estado de acesso não autorizado.

Numa quinta rodada, três capacidades de produto/fechamento:

1. **Step-up simulado para ações sensíveis:** `StepUpService` central com diálogo no shell — homologar prestação de contas e conceder acesso exigem declaração de identidade antes de aplicar; cancelar não aplica nada. No produto real, esse é o ponto de MFA/reautenticação.
2. **Relatórios computados:** a página saiu do nível N1 — pessoas por unidade, solicitações por status, tesouraria por categoria (com sinal entrada/saída) e painel de operação (escalas confirmadas, ciência média, eventos, grupos), tudo derivado das fixtures com barras proporcionais e reagindo ao recorte e às mutações.
3. **White-label ao vivo:** a configuração ministerial ganhou presets de tema que redefinem os aliases semânticos na raiz do documento — o shell inteiro muda de cor sem tocar em componentes, recombinando apenas primitivos existentes do design system (zero hex novo); persiste em sessionStorage, com restauração do padrão AD Belém. Vocabulário por ministério tem prévia estática.

A suíte cresceu acompanhando as rodadas — hoje são 97 testes unitários e 55 testes E2E Playwright cobrindo toda a superfície do mock.

Numa rodada de enriquecimento funcional da tesouraria (após auditoria que encontrou bugs e fluxos incompletos), integrada ao modelo de custódia decisória dos fluxos da igreja local:

1. **Ciclo de competência vivo:** as prestações deixaram de ser fixtures fixas — o seletor de competência deriva dos meses com movimento, prestações existentes e o mês corrente; métricas do fechamento (entradas, saídas, pendências, conciliação) são computadas **por competência**; qualquer unidade operacional do recorte pode ter a prestação da competência **iniciada** pela tesouraria, com divergência esperado × recebido semeada nas fixtures.
2. **Ciclo de vida completo da prestação com custódia:** aberta → enviada → em conferência → homologada (ou devolvida → reaberta → reenviada). Recebimento e homologação são atos distintos da tesouraria superior — o nível revisor é derivado da hierarquia (igreja local → sede setorial do próprio setor; sede setorial → sede do ministério; sede do ministério → colegiado), e botões refletem o que o perfil atual pode fazer em cada prestação. Homologação revalida pendências antes de aplicar.
3. **Inadimplência visível:** a tabela de fechamento parte das igrejas operacionais do recorte — unidade sem prestação iniciada aparece como “não iniciada”, ordenada por urgência (devolvidas e aguardando homologação primeiro). Drill-down por unidade mostra lançamentos da competência, totais, divergência esperado × recebido e a trilha de auditoria da prestação.
4. **Integridade da máquina de estados:** competência enviada/em conferência/homologada congela lançamento, edição e estorno na unidade; editar valor ou categoria de lançamento conciliado o devolve a pendente (anexar comprovante ou corrigir descrição não reinicia a conciliação); lançamento não entra em data futura nem em unidade sem caixa próprio (agrupamentos administrativos e pontos de pregação saíram dos seletores).
5. **Repasse direcional e conciliação por lado:** repasses seguem a hierarquia — igreja ↔ sede setorial do próprio setor, sede setorial ↔ sede do ministério — incluindo o fluxo ascendente (igreja repassa à sede) sem exigir escopo no destino; a conciliação deixou de ser em cascata: cada tesouraria concilia o próprio lado do par interno.
6. **Modelo financeiro enriquecido:** lançamentos ganham conta fictícia (caixa físico/conta bancária) e comprovante anexável na criação e na edição; o plano de contas passou a vir do repositório (governança) em vez de literal no componente; painel local exibe “saldo em caixa” incluindo repasses internos recebidos — dinheiro real no livro da unidade — enquanto a visão consolidada continua excluindo movimentos internos.
7. **Superfícies de atenção:** cockpit da home e painel da tesouraria passaram a contar prestações devolvidas (ação corretiva do tesoureiro local), enviadas/em conferência aguardando homologação (caixa de entrada da superior) e lançamentos sem comprovante; estados terminais ganharam severity correta (homologada em verde, estornado neutro, enviada/em conferência informativa) e botões de header respeitam capabilities de leitura.

Numa terceira rodada, de hardening de interface após auditoria completa (código, verificação técnica e inspeção visual em três viewports):

1. **Tabelas responsivas de verdade:** `.table-scroll` passou a rolar horizontalmente em todas as larguras (não só abaixo de 700px), com sombra de overflow nas bordas — ações de tesouraria, unidades e acessos deixam de ficar cortadas em tablet/desktop.
2. **Shell acessível a teclado:** skip link com foco movido ao conteúdo; sidebar mobile fechada sai da ordem de tabulação (`visibility`), com `aria-expanded`/`aria-controls`, backdrop, Escape e foco movido para dentro/fora corretamente; links ativos ganham `aria-current`; foco visível global inclusive em botões PrimeNG; `ko-button` encaminha `ariaLabel` ao botão interno; toasts de erro usam `role="alert"`.
3. **Paleta ⌘K como modal de verdade:** `aria-modal`, focus trap, navegação por setas, restauração de foco ao trigger e deep-link de pessoas (`/gestao/pessoas?pessoa=ID` abre a ficha).
4. **Home e relatórios fiéis às capabilities:** cockpit "exige atenção", métricas e seções de relatórios filtrados pelo que o perfil realmente pode acessar — sem links que terminam em acesso negado nem contagens de domínios fora do papel.
5. **Demais correções:** confirmação antes de redefinir as fixtures; concessão de acesso preserva o formulário quando o step-up é cancelado (com feedback); estados vazios em documentos e grupos; agenda mobile vira lista cronológica e eventos multi-dia aparecem em todos os dias cobertos; importação permite revisar homônimos linha a linha; rotas de tesouraria inválidas caem em não-encontrada; barras de relatórios só exibem percentuais com denominador real; capacidades de secretaria local (agenda/grupos) e tesouraria local (relatórios) alinhadas à tabela de perfis desta spec.

Lacunas conscientes antes da validação externa: a simulação de latência é global (skeleton do shell) e não por operação individual; o login não simula credenciais inválidas e o step-up é declaratório (sem código/segundo fator de verdade); relatórios não exportam CSV/PDF; a ciência de avisos é projeção agregada, não individual; recorrência de eventos não é simulada; a importação não faz parsing de arquivo real (apenas texto colado); relatórios e configuração ministerial permanecem majoritariamente N1; a paleta não possui ações contextuais de registro; contraste APCA e revisão com leitor de tela real (não apenas inspeção de ARIA) continuam pendentes de validação dedicada.

## 1. Contexto e requisitos

O primeiro artefato de construção do backoffice será um **protótipo web navegável 100% mockado**. Ele deve permitir validar com secretaria, tesouraria, pastorado, coordenações e administração se a arquitetura de navegação, o contexto institucional e os fluxos propostos fazem sentido antes de construir autenticação real, API, banco de dados e integrações.

“100% mockado” significa:

- nenhuma chamada a API real;
- nenhum dado real de membros, crianças, contribuições ou atendimento pastoral;
- nenhuma persistência obrigatória entre sessões;
- fixtures fictícias, determinísticas e tipadas;
- mutações apenas em memória ou armazenamento local explicitamente marcado como demonstração;
- selo visual de **“Dados fictícios”** nas áreas demonstráveis.

O mock não é um protótipo estático. Ele deve exercitar navegação real, rotas, componentes, estados de interface, responsividade, permissões aparentes e troca de contexto. Ao mesmo tempo, deve evitar profundidade desnecessária: a cobertura será ampla entre perfis, mas a profundidade será seletiva.

Requisitos principais:

1. uma única aplicação Angular modular para o backoffice;
2. menus, home e ações derivados de papel, escopo, departamento, unidade e recursos habilitados;
3. presets de perfil para demonstração, sem presumir que “perfil” seja um enum fixo de segurança;
4. camada de dados por contratos/repositórios, permitindo substituir mocks pela API real;
5. uso do design system do Koinonia e do tema da instância sem hard-coding institucional no núcleo;
6. experiência desktop-first, responsiva para consulta em tablet/celular;
7. estados de carregamento, vazio, erro, parcial e sucesso simulados nas superfícies principais;
8. testes automatizados mínimos para navegação por perfil e fluxos críticos do mock.

## 2. Escopo técnico

### Dentro

- Shell único de gestão em `/gestao/`, com cabeçalho, navegação, contexto e área de usuário.
- Seletor de perfil mockado e seletor de unidade/contexto, ambos exclusivos da demonstração.
- Navegação por módulos com rotas lazy-loaded.
- Fixtures fictícias para organização, unidades, pessoas, papéis, concessões, documentos, solicitações, eventos, grupos, escalas, avisos, indicadores e lançamentos financeiros.
- Superfícies navegáveis dos módulos prioritários: M01, M02, M03, M05, M06 recortado, M08, M09 e M14 recortado.
- Fluxos simulados de secretaria, aprovação, escalas, tesouraria e concessão de acesso.
- Estados não felizes e dados incompletos explicitamente representados.
- Testes unitários/componentes e testes E2E mínimos dos fluxos de demonstração.

### Fora

- Firebase Authentication, MFA, sessão real ou autorização real.
- API Spring Boot, PostgreSQL, Firebase Admin SDK, R2, worker ou fila.
- Dados reais, importação real, documentos oficiais ou integrações externas.
- Operação real de tesouraria, contribuições, repasses, pagamentos ou conciliação bancária.
- App de membros, portal público, modo de apoio/check-in e painel OPS do fornecedor.
- Implementação completa dos módulos M04, M07, M10, M11, M12, M13 e M15.
- Qualquer promessa de que a tesouraria está no piloto operacional. No mock, ela aparece para validar navegação, isolamento e vocabulário de uma onda futura.

## 3. Perfis mockados

O mock deve tratar “perfil” como uma **combinação de papel + escopo + departamento + unidade + vigência**, não como uma categoria fixa de pessoa. Os presets abaixo existem para facilitar demonstração. Na implementação real, eles devem virar concessões explícitas calculadas no servidor.

| Preset no mock | Escopo de demonstração | Home inicial | Menus/ações principais | Exemplo de limite visível |
|---|---|---|---|---|
| Administração da instância | Ministério/instância | Cobertura, pendências e configuração | Estrutura, acessos, relatórios, configuração ministerial | Não recebe automaticamente acesso a motivos pastorais ou contribuições individuais |
| Secretaria principal/sede | Ministério ou administração principal | Pendências da rede e trâmites | Solicitações, documentos, agenda institucional, relatórios, modelos | Não edita tesouraria local sem concessão específica |
| Secretaria setorial | Setor | Pendências do setor e igrejas | Solicitações, documentos, agenda setorial, relatórios, unidades do escopo | Não abre fichas de outras unidades sem autorização explícita |
| Secretaria local | Igreja/igreja | Fila operacional da unidade | Pessoas, documentos, solicitações, agenda, grupos, importação simulada | Não vê tesouraria, configuração ministerial ou pendências de outras igrejas |
| Pastor/dirigente | Igreja ou setor | Resumo, pendências e decisões | Aprovações, agenda, relatórios, documentos autorizados | Não edita lançamentos financeiros nem acessa registros reservados por cargo apenas |
| Tesouraria local | Igreja/igreja | Caixa, contas e prestação | Painel financeiro, lançamentos, contas, prestação de contas, relatórios financeiros | Não vê documentos eclesiásticos ou fichas pessoais sem concessão |
| Tesouraria setorial/principal | Setor/ministério | Consolidado e repasses autorizados | Contas autorizadas, repasses, prestações, relatórios agregados | Não vê lançamentos individuais fora do escopo autorizado |
| Coordenador setorial de departamento | Departamento + setor | Escalas, eventos e grupos do departamento | Grupos, escalas, agenda, avisos, indicadores do departamento | Não acessa tesouraria nem documentos reservados |
| Líder/professor local | Grupo/turma/equipe | Próximos compromissos e pendências do grupo | Meus grupos, escalas, presenças, materiais e avisos delegados | Não vê cadastro geral, tesouraria ou configuração |

O mock deve permitir também um caso de **pessoa com múltiplos papéis**, por exemplo secretaria local + coordenadora setorial, para validar o seletor de contexto e a união controlada de permissões.

## 4. Arquitetura proposta

### 4.1 Forma geral

```text
Angular shell /gestao
  ├─ contexto atual (organização, unidade, departamento, papel em uso)
  ├─ capabilities derivadas do preset mockado
  ├─ feature modules lazy-loaded
  │    ├─ inicio
  │    ├─ pessoas
  │    ├─ documentos e solicitações
  │    ├─ agenda e avisos
  │    ├─ grupos e escalas
  │    ├─ tesouraria
  │    ├─ estrutura e acessos
  │    └─ relatórios e configuração
  └─ contratos de dados / repositórios
       ├─ implementação mockada com fixtures
       └─ implementação futura pela API /api/v1
```

O shell possui o estado de contexto e a navegação. Os módulos não devem procurar dados diretamente em fixtures nem presumir perfis fixos. Eles consomem contratos de dados e recebem capabilities calculadas.

### 4.2 Direção de implementação Angular

- Componentes standalone e rotas lazy-loaded por feature.
- PrimeNG com preset Aura customizado por adapter central de tokens para tabelas, formulários, diálogos e navegação acessível.
- Componentes compartilhados expostos por wrappers `ko-*`; telas não devem consumir controles visuais PrimeNG indiscriminadamente nem customizá-los com `::ng-deep`/`!important`.
- Angular CDK apenas para comportamentos pontuais não cobertos pela biblioteca principal.
- Reactive Forms para fluxos simulados de criação/edição.
- Signals ou estado reativo local para contexto, fixtures e mutações em memória.
- Repositórios/interfaces por domínio, com implementações `Mock*Repository` nesta fase.
- Interceptor ou camada mock com latência controlada e simulação opcional de erro, quando útil para demonstrar estados.
- Design tokens semânticos do Koinonia; nenhum valor `--adb-*` em componentes compartilhados.

O backoffice deve residir em `projects/admin`, mantendo `projects/mobile` como o projeto Flutter de membros. Essa separação por pasta não significa aplicações administrativas distintas por perfil: dentro de `projects/admin` continua havendo um único shell de gestão.

A biblioteca de UI adotada é PrimeNG com adapter próprio de tokens, conforme [ADR-0004](../../04-decisoes/adr-0004-primeng-adapter-tokens.md). A Fase 0 só deve instalar/publicar essa dependência depois que a licença PrimeUI estiver regularizada; se isso não for viável, o fallback registrado é Angular Material + CDK.

Sugestão de organização inicial, ajustável quando o projeto for criado:

```text
projects/admin/src/app/
  core/
    capabilities/
    context/
    data/
      contracts/
      mock/
      fixtures/
    layout/
  features/
    inicio/
    pessoas/
    documentos/
    solicitacoes/
    agenda/
    grupos/
    escalas/
    tesouraria/
    estrutura/
    relatorios/
    configuracoes/
```

### 4.3 Rotas iniciais

| Rota | Finalidade |
|---|---|
| `/gestao/inicio` | Home adaptada ao papel e ao contexto |
| `/gestao/pessoas` | Lista, busca e ficha fictícia de pessoas |
| `/gestao/solicitacoes` | Fila de solicitações e trâmites |
| `/gestao/documentos` | Documentos, modelos e emissões simuladas |
| `/gestao/agenda` | Agenda institucional/local e detalhe de evento |
| `/gestao/grupos` | Grupos, participantes e equipes |
| `/gestao/escalas` | Escalas, atribuições e confirmações mockadas |
| `/gestao/avisos` | Avisos segmentados e ciência simulada |
| `/gestao/tesouraria/painel` | Resumo financeiro fictício |
| `/gestao/tesouraria/lancamentos` | Lançamentos e filtros mockados |
| `/gestao/tesouraria/prestacao-contas` | Fechamento e prestação simulados |
| `/gestao/estrutura/unidades` | Árvore/lista de unidades |
| `/gestao/estrutura/acessos` | Usuários, concessões e revisão simulada |
| `/gestao/relatorios` | Indicadores e pendências agregadas |
| `/gestao/configuracoes/ministerio` | Tema, vocabulário, recursos e modelos em modo leitura/simulado |

O contexto selecionado deve ser visível no shell e preservado em navegação interna. Quando necessário, usar query params para unidade/departamento, facilitando deep links de demonstração.

## 5. Profundidade por superfície

A cobertura é ampla, mas nem toda tela precisa de fluxo completo. Usar estes níveis:

| Nível | Significado |
|---|---|
| N0 | Placeholder explicativo ou módulo desabilitado por feature flag |
| N1 | Navegável: lista, detalhe básico e dados mockados |
| N2 | Fluxo simulado: formulário, validação, confirmação e mudança de estado em memória |
| N3 | Preparado para contrato: estados, erros e contratos alinhados à futura API |

| Superfície | Profundidade inicial | Observação |
|---|---:|---|
| Shell, contexto, capabilities e navegação | N3 | Base de todo o mock |
| Home por perfil | N2 | Deve mudar visivelmente por papel/escopo |
| Pessoas e ficha básica | N2 | Fluxo principal da secretaria local |
| Documentos e solicitações | N2 | Emissão/acompanhamento/aprovação simulados |
| Agenda e detalhe de evento | N1 | Recorrência avançada fora do mock |
| Grupos e participantes | N1 | Edição completa pode ficar para depois |
| Escalas | N2 | Publicar, substituir e confirmar de forma simulada |
| Avisos | N1 | Segmentação visível; envio real fora |
| Tesouraria — painel e lançamentos | N2 | Criar/editar/estornar lançamento fictício |
| Tesouraria — prestação e relatórios | N1 | Fechamento simplificado; sem conciliação real |
| Estrutura e concessões | N2 | Simular concessão/revogação e impacto no menu |
| Relatórios/indicadores | N1 | Mostrar completude e data de atualização |
| Configuração ministerial | N1 | Demonstrar tema/vocabulário/features sem edição real |
| Módulos fora do recorte | N0 | Omitir ou exibir como não habilitados |

## 6. Dados mockados

As fixtures devem ser pequenas o suficiente para manter, mas relacionadas o suficiente para demonstrar escopo e permissões. Todos os dados são fictícios.

| Entidade mockada | Campos essenciais | Relações demonstradas |
|---|---|---|
| Organização/ministério | id, nome exibido, slug, tema, vocabulário | Unidades, configuração, usuários |
| Unidade | id, organização, tipo, nome fictício, parentesco, situação | Setor, sede, igreja |
| Departamento | id, nome, escopo | Grupos, coordenadores, eventos |
| Pessoa | id, nome fictício, contato fictício, vínculo, unidade | Família/responsável simplificado, participações |
| Conta/usuário mockado | id, pessoa, presets disponíveis | Concessões e contextos |
| Concessão | papel, ação/recurso, unidade, departamento, vigência | Menus e autorização aparente |
| Documento/modelo | id, tipo, unidade, status, data | Pessoa, solicitação, aprovadores |
| Solicitação | id, tipo, solicitante, unidade, status, pendência | Aprovação/devolução simulada |
| Evento | id, título, data, local, visibilidade, organizador | Agenda e descoberta |
| Grupo/equipe | id, nome, departamento, unidade, participantes | Escalas e líderes |
| Escala/atribuição | id, evento, grupo, participante, status | Confirmação/substituição simulada |
| Aviso | id, título, público, unidade, status | Ciência/visualização mockada |
| Conta financeira | id, unidade, nome fictício, tipo | Lançamentos e prestação |
| Lançamento financeiro | id, conta, data, categoria, valor, status | Painel e prestação fictícios |
| Indicador | id, escopo, valor, data, completude | Relatórios e dashboards |

Regras das fixtures:

1. IDs estáveis e legíveis, como `unid_sede_ficticia` e `pessoa_0001`.
2. Nomes fictícios neutros; não usar membros reais nem reproduzir dados do ADBELEMSP.
3. Valores financeiros claramente fictícios e arredondados.
4. Pelo menos três unidades no mesmo setor para demonstrar isolamento e agregação.
5. Pelo menos uma unidade fora do setor para demonstrar acesso negado/oculto.
6. Dados incompletos intencionais para validar relatórios com completude.

## 7. Fluxos simulados prioritários

### 7.1 Secretaria local — pessoa, documento e solicitação

1. Secretaria local abre `/gestao/pessoas`.
2. Busca uma pessoa fictícia e abre a ficha.
3. Inicia uma solicitação/documento a partir da ficha.
4. Preenche formulário com validação e confirma.
5. A solicitação aparece na fila da unidade com status pendente.
6. Ao trocar para secretaria setorial ou pastor/dirigente autorizado, a pendência aparece para análise.
7. Ao aprovar/devolver, o status muda apenas em memória e a home reflete a atualização.

### 7.2 Contexto múltiplo — mesma pessoa, mais de um papel

1. Usuário mockado possui papel de secretaria local e coordenação setorial.
2. No contexto local, vê pessoas, documentos e agenda da unidade.
3. Ao trocar para coordenação setorial, o menu muda para grupos, escalas, eventos e indicadores do departamento.
4. O shell mantém visível unidade, papel e departamento em uso.
5. Uma ação indisponível no contexto não aparece no menu; se acessada por URL, exibe estado de acesso não autorizado simulado.

### 7.3 Líder/coordenador — escala

1. Líder abre uma escala futura do seu grupo.
2. Visualiza participantes, confirmações e pendências.
3. Substitui um participante ou ajusta uma atribuição.
4. A interface mostra confirmação e estado atualizado em memória.
5. Coordenador setorial vê a escala no recorte autorizado, sem acesso a tesouraria/documentos reservados.

### 7.4 Tesouraria local — lançamento e prestação

1. Tesouraria local abre painel financeiro fictício.
2. Filtra lançamentos por período e categoria.
3. Cria um lançamento fictício com validação de campos.
4. Marca o lançamento como confirmado/estornado em memória.
5. Abre prestação de contas e vê totais, pendências e completude.
6. Ao trocar para secretaria local, a área financeira some da navegação.

### 7.5 Administração/estrutura — concessão de acesso

1. Administrador abre unidades e acessos.
2. Seleciona uma pessoa fictícia e concede papel em unidade/departamento com vigência.
3. O mock recalcula capabilities e mostra como o menu daquela pessoa mudaria.
4. Revogação simulada remove o acesso e registra evento em uma trilha fictícia.
5. A interface diferencia cargo eclesiástico de permissão de software.

## 8. Estados e qualidade de experiência

| Estado | Obrigatório? | Como simular |
|---|---:|---|
| Carregamento | Sim | Skeletons com latência controlada em listas/dashboards |
| Vazio | Sim | Unidade sem solicitações, grupo sem escala, filtro sem resultado |
| Erro | Sim | Falha simulada de carregamento com ação de tentar novamente |
| Parcial | Sim | Dashboard com indicadores desatualizados ou um card sem dados |
| Sucesso | Sim | Confirmação após criar lançamento, emitir documento ou atualizar escala |
| Não autorizado | Sim | URL de módulo fora do papel/contexto |
| Offline | Opcional | Apenas mensagem demonstrativa; não há sincronização real |
| Conflito | Opcional | Simular alteração concorrente em escala, se útil para validação |

Diretrizes visuais e operacionais:

- densidade adequada a ferramenta administrativa: tabelas compactas, filtros visíveis e ações próximas ao contexto;
- números, IDs e timestamps com `tabular-nums` na família tipográfica comum do produto;
- breadcrumbs ou título claro de área em fluxos profundos;
- atalhos de teclado somente se forem realmente implementados e visíveis;
- navegação por teclado, foco visível e contraste conforme o design system;
- nada de dashboards decorativos sem ação: cada cartão precisa responder “o que exige atenção?” ou “qual próxima ação?”.

## 9. Segurança e privacidade no mock

- O seletor de perfil é um controle de demonstração, não autenticação.
- O mock não prova segurança real; ele valida somente arquitetura de navegação e expectativa de autorização.
- Não inserir dados reais em fixtures, screenshots, vídeos, testes ou exemplos.
- Exibir selo “Dados fictícios” em demonstrações compartilháveis.
- Não usar nomes reais de membros; nomes de unidades também devem ser fictícios até validação institucional.
- Não persistir dados mockados fora do navegador por padrão. Se `localStorage` for usado para preservar demonstração, deve haver ação explícita de redefinir dados.
- Não incluir segredos, tokens, chaves ou endpoints privados no código mockado.

## 10. Plano de construção por fases

### Fase 0 — Fundação do projeto

- Criar aplicação Angular do backoffice em `projects/admin` e configurar build, lint, testes e formatação.
- Regularizar e configurar a chave PrimeUI antes de instalar/publicar PrimeNG; sem chave válida, usar o fallback documentado no ADR-0004 em vez de aceitar aviso de licença.
- Integrar tokens do design system e tema claro proposto.
- Configurar PrimeNG/Aura, adapter central de tokens do Koinonia, wrappers visuais iniciais e base de acessibilidade.
- Configurar lint de convenções de UI para bloquear hex hardcoded, botões PrimeNG crus fora do wrapper e crescimento de `::ng-deep`/`!important`.
- Configurar testes unitários/componentes e Playwright.

**Saída esperada:** app vazio rodando com tema, tipografia, layout base e pipeline de verificação.

### Fase 1 — Shell, contexto e capabilities

- Implementar shell `/gestao/` com navegação, cabeçalho, área de usuário e selo de dados fictícios.
- Implementar seletor de perfil mockado e seletor de unidade/contexto.
- Criar modelo de capabilities e filtro de navegação.
- Implementar estado de acesso não autorizado simulado.

**Saída esperada:** trocar de perfil muda menu, home e rotas acessíveis sem recarregar dados reais.

### Fase 2 — Fixtures e repositórios mockados

- Definir tipos/contratos de dados das entidades principais.
- Criar fixtures relacionais com unidades, pessoas, concessões e conteúdo operacional.
- Implementar repositórios mockados com latência controlada e erros simuláveis.
- Criar comando/ação para redefinir o estado do mock.

**Saída esperada:** telas consomem contratos, não fixtures diretamente.

### Fase 3 — Homes e dashboards por perfil

- Criar composição de home para cada preset principal.
- Mostrar pendências, próximos eventos, indicadores e ações permitidas.
- Incluir dados incompletos/desatualizados de propósito.
- Validar densidade e hierarquia com usuários internos.

**Saída esperada:** cada perfil reconhece sua rotina sem navegação genérica excessiva.

### Fase 4 — Secretaria local e trâmites

- Implementar lista/ficha de pessoas.
- Implementar solicitações e documentos mockados.
- Implementar fluxo de aprovação/devolução por secretaria setorial/pastor autorizado.
- Implementar estados vazios, erro, sucesso e não autorizado.

**Saída esperada:** fluxo ponta a ponta simulado da secretaria pode ser demonstrado.

### Fase 5 — Agenda, grupos e escalas

- Implementar agenda, detalhe de evento e visibilidade fictícia.
- Implementar grupos/equipes e participantes.
- Implementar escalas com confirmação/substituição em memória.
- Implementar avisos simples segmentados.

**Saída esperada:** líder/coordenador consegue demonstrar organização semanal.

### Fase 6 — Tesouraria mockada

- Implementar painel financeiro, contas e lançamentos fictícios.
- Implementar criação/edição/estorno simulados.
- Implementar prestação de contas e relatórios simples.
- Reforçar isolamento: perfis sem concessão não veem nem acessam a área.

**Saída esperada:** navegação e linguagem da tesouraria podem ser validadas sem operação financeira real.

### Fase 7 — Estrutura, acessos, relatórios e configuração

- Implementar árvore/lista de unidades.
- Implementar concessões/revogações mockadas e simulação de impacto no menu.
- Implementar relatórios agregados com completude e data de atualização.
- Implementar visualização de configuração ministerial e recursos habilitados.

**Saída esperada:** o mock demonstra governança e adaptação por instância.

### Fase 8 — Hardening e roteiro de validação

- Completar responsividade e navegação por teclado.
- Revisar todos os estados não felizes.
- Criar roteiro de demonstração por perfil.
- Rodar testes unitários, componentes e E2E.
- Preparar roteiro de feedback para secretaria, tesouraria, pastorado e coordenação.

**Saída esperada:** protótipo navegável pronto para sessões de validação.

## 11. Testes

- **Unitários:** cálculo de capabilities, filtro de menu, regras de visibilidade e reducers/estado de contexto.
- **Componentes:** shell, troca de contexto, listas, formulários e estados de erro/vazio.
- **E2E Playwright:** um fluxo por perfil principal, incluindo acesso negado a área não autorizada.
- **Fixtures:** validação estrutural dos dados mockados e das relações entre unidades/pessoas/concessões.
- **Acessibilidade:** foco, navegação por teclado, rótulos, contraste e anúncio de atualizações.
- **Regressão visual/manual:** breakpoints desktop, tablet e celular; densidade das tabelas e legibilidade.

Critério técnico mínimo: a suíte deve impedir que um perfil sem concessão veja tesouraria, estrutura ou documentos apenas porque o componente foi renderizado diretamente.

## 12. Validação com pessoas usuárias

O roteiro de validação deve medir compreensão, não apenas opinião estética:

1. a pessoa identifica em qual unidade/papel está operando?
2. ela encontra a próxima ação sem ajuda?
3. ela entende o que está pendente e o que já foi concluído?
4. ela percebe quando um dado está incompleto ou desatualizado?
5. ela interpreta corretamente ausência de acesso versus ausência de dados?
6. secretaria e tesouraria reconhecem o vocabulário proposto?
7. usuários com múltiplos papéis entendem a troca de contexto?

A saída esperada é uma lista de ajustes de navegação, vocabulário, permissões e profundidade — não aprovação automática do escopo operacional.

## 13. Alternativas consideradas

| Alternativa | Vantagens | Riscos | Por que não foi escolhida |
|---|---|---|---|
| Construir API real primeiro | Valida regras e persistência desde o início | Alto custo antes de validar navegação e papéis; maior chance de retrabalho | O mock responde mais rápido às perguntas de produto |
| Apps separados por perfil | Menus pequenos e foco visual | Duplicação, múltiplos logins e baixa validação de contexto compartilhado | Rejeitado pelo ADR-0001 |
| Protótipo estático em design | Muito rápido para apresentação | Não valida rotas, estados, responsividade, permissões aparentes nem componentes reais | Pode complementar, não substituir |
| Mock apenas da secretaria | Escopo menor | Não responde à necessidade de avaliar vários perfis e limites entre secretaria/financeiro/coordenação | Cobertura ampla com profundidade seletiva atende melhor |

## 14. Critérios de saída do mock

O backoffice mockado estará pronto para orientar as próximas specs quando:

- [ ] todos os presets principais puderem ser demonstrados;
- [ ] menus e home mudarem de forma compreensível por papel/contexto;
- [ ] os fluxos prioritários da seção 7 estiverem navegáveis;
- [ ] nenhum dado real ou referência hard-coded à AD Belém estiver no núcleo dos componentes;
- [ ] a camada mockada puder ser substituída por adaptadores de API sem reescrever telas;
- [ ] estados não felizes estiverem representados nas superfícies principais;
- [ ] testes E2E mínimos passarem para os fluxos de demonstração;
- [ ] houver uma lista registrada de ajustes a partir da validação com usuários.

## 15. Decisões e perguntas abertas

| Item | Tipo | Responsável | Bloqueio? |
|---|---|---|---:|
| Confirmar presets usados na primeira sessão de validação | Pergunta de produto | Produto + secretaria/pastorado | Não bloqueia fundação |
| Escolher os dois fluxos mais importantes para profundidade N2 inicial | Pergunta de produto | Produto + secretaria | Bloqueia fases 4–5 |
| Validar vocabulário de tesouraria antes da fase 6 | Pergunta operacional | Tesouraria | Não bloqueia fundação |
| Definir se o mock será apenas local ou publicado em ambiente de demonstração | Operação/segurança | Produto + engenharia | Bloqueia compartilhamento externo |
| Validar nomes fictícios de unidades e vocabulário exibido nas demonstrações | Comunicação/institucional | Produto + comunicação | Antes de apresentar externamente |
