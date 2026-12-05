# PRD — Plataforma integrada AD Belém

> **Camada:** produto
> **Tipo:** Product Requirements Document (PRD)
> **Status:** em validação — proposta, não aprovada institucionalmente
> **Última atualização:** 2026-12-05
> **Responsável:** a definir
> **Fonte detalhada:** [Concepção funcional consolidada](./concepcao-funcional-consolidada.md)

Este PRD consolida o que se propõe construir primeiro, para quem, com quais limites e como medir sucesso. Ele não substitui as pesquisas nem as specs detalhadas. Quando houver conflito sobre escopo, este documento deve ser atualizado explicitamente em vez de criar interpretações paralelas.

## 1. Resumo executivo

O Koinonia é o nome interno de uma proposta de plataforma integrada para apoiar a operação da AD Belém em três frentes:

1. **Administração eclesiástica:** secretarias, documentos, membresia, agenda e coordenação entre unidades.
2. **Participação dos membros:** agenda, avisos, grupos, escalas, inscrições e solicitações pelo celular.
3. **Coordenação institucional:** visão autorizada da sede/setores sobre pendências, cobertura e indicadores agregados.

A proposta inicial não é “construir tudo”. É validar um núcleo operacional em um setor e algumas igrejas, começando pelo diagnóstico do que já existe — especialmente o ADBELEMSP — para decidir integrar, aproveitar, conviver ou substituir parcialmente. Também não é “ignorar o que ficou fora”: capacidades adjacentes relevantes entram desde o início como presença mínima controlada, discovery ou integração limitada, com decisão explícita antes de virarem produto completo.

**Adaptação multi-ministério.** A AD Belém é o primeiro ministério e a primeira instância. Como as Assembleias de Deus se organizam em ministérios independentes — por exemplo Belém, Santo Amaro, Madureira e Vitória em Cristo — o produto deve nascer com o núcleo desacoplado das particularidades do Belém. A expansão para outros ministérios não é escopo do piloto, mas arquitetura, dados e design não podem inviabilizá-la.

## 2. Contexto e evidências

Principais evidências já documentadas:

- A AD Belém possui estrutura extensa e diversa, com sede ministerial, setores, igrejas, campos e coordenações de departamentos. Ver [perfil institucional](../01-ideacao-e-pesquisa/perfil-institucional-ad-belem.md).
- Já existe o aplicativo público ADBELEMSP, com descrição de localização de igrejas, carteira digital, transferências, cartas e grupos. Isso altera o ponto de partida: a primeira etapa é diagnóstico, não reinvenção. Ver [pesquisa de mercado](../01-ideacao-e-pesquisa/pesquisa-mercado-e-concepcao-inicial.md).
- O mercado de sistemas para igrejas já cobre cadastro, grupos, eventos, finanças, app e multi-igreja. A hipótese de vantagem está na aderência operacional, implantação, continuidade dos dados e qualidade de uso, não apenas na existência dessas capacidades.
- Informações e rotinas parecem distribuídas entre sistemas, planilhas, mensagens e processos locais. Esta é uma hipótese operacional a validar, não uma conclusão final.

## 3. Problema

Pessoas e equipes executam trabalho repetido ou desencontrado porque cadastros, agenda, documentos, escalas e avisos não circulam de forma confiável entre igrejas, setores e administração principal.

Problemas esperados a validar:

- recadastro e duplicidade de informações;
- dificuldade de saber qual dado está atualizado;
- solicitações à secretaria sem acompanhamento transparente;
- agendas e avisos dispersos;
- escalas organizadas manualmente e sujeitas a conflitos;
- consolidação entre igrejas e setores dependente de trabalho manual;
- ausência de permissões claras quando múltiplas unidades participam da mesma rotina.

## 4. Objetivos e resultados esperados

| Objetivo | Resultado esperado | Indicador proposto |
|---|---|---|
| Reduzir retrabalho administrativo | Uma rotina de secretaria executada ponta a ponta sem planilha paralela | Tempo por solicitação; retrabalho; pedidos reabertos |
| Melhorar confiabilidade dos dados | Uma fonte oficial por domínio e conferência de importação | Cadastros duplicados; divergências encontradas |
| Facilitar participação | Membros encontram agenda, avisos, grupos e escalas em uma experiência única | Uso semanal em ações úteis; confirmações concluídas |
| Apoiar coordenação sem invadir autonomia | Setor acompanha pendências autorizadas sem acesso irrestrito à operação local | Pendências resolvidas; revisão de permissões sem incidentes |
| Validar implantação replicável | Aprender como importar, treinar e suportar igrejas diferentes | Tempo até primeira rotina concluída; adoção por unidade |
| Preservar núcleo reutilizável | Regras comuns separadas da configuração da AD Belém | Dependências hard-coded inventariadas; adaptação fictícia de tema/vocabulário validada |

As metas numéricas ainda não devem ser fixadas antes da medição inicial do piloto.

## 5. Usuários e interfaces

| Público | Necessidade principal | Interface prioritária |
|---|---|---|
| Presidência, pastorado e direção | Visão confiável, governança e decisões | Painel web/visão institucional |
| Secretaria | Cadastros, documentos, solicitações e histórico | Painel web |
| Tesouraria | Rotinas financeiras e prestação de contas, em onda posterior | Painel web |
| Líderes, professores e regentes | Grupos, turmas, escalas, presença e materiais | Experiência móvel + web quando necessário |
| Membros e congregados | Agenda, avisos, escalas, inscrições e solicitações | Experiência móvel/web responsiva |
| Responsáveis por crianças | Inscrições e autorizações em atividades apropriadas | Experiência móvel + operação presencial |
| Visitantes | Encontrar igrejas, horários e eventos públicos | Portal público sem login obrigatório |
| Equipe de implantação/fornecedor | Importação, suporte e acompanhamento autorizado | Painel operacional restrito |

## 6. Escopo proposto do primeiro piloto

### 6.1 Recorte organizacional

Hipótese inicial: **um setor com 3–5 igrejas participantes, incluindo sua Sede Setorial**, com perfis diferentes de porte e familiaridade digital. A amostra deve permitir observar diferenças operacionais, não representar estatisticamente todo o ministério.

### 6.2 Capacidades propostas

O núcleo proposto combina:

| Área | Funcionalidades relacionadas | Recorte inicial |
|---|---|---|
| Estrutura institucional e acesso | F01, F02 | Unidades, responsáveis, papéis, escopos e revisão básica de acesso |
| Cadastro e implantação | F03, F33 | Cadastro mínimo, famílias/responsáveis, importação assistida e conferência |
| Grupos e escalas | F09, F10 | Um ou dois grupos/equipes por unidade, escala manual e confirmação |
| Agenda e descoberta | F14, F15 | Agenda por unidade, visibilidade, grade local configurável com presets opcionais, recorrências/exceções e descoberta por lista |
| Comunicação e experiência móvel | F18, F19 | Avisos segmentados, caixa de avisos, preferência de canal, agenda e grupos no celular |
| Indicadores básicos | F26 | Cobertura de implantação, uso e pendências, com dados incompletos sinalizados |
| Rotina administrativa ponta a ponta | F06/F07/F08 ou outra escolhida | Uma rotina real de secretaria definida após diagnóstico |
| Capacidades adjacentes em presença mínima | Recortes de F18, F20, F35, F40–F43 e integrações externas | Discovery, preparação arquitetural e experimentos controlados de comunicação, mídia, offline, pagamentos/contabilidade, Bíblia/Harpa, interações e IA — sem produto completo |

A rotina administrativa deve ser escolhida com a secretaria. A transferência entre igrejas é candidata forte, mas só deve entrar se houver lacuna real no sistema atual e valor operacional comprovado.

### 6.3 O que o piloto precisa provar

- a estrutura institucional consegue representar setor, Sede Setorial e igrejas sem duplicar cadastros;
- papéis e escopos impedem acesso indevido sem travar a operação;
- membros e líderes conseguem concluir ações úteis pelo celular;
- secretarias conseguem operar uma rotina real com menos retrabalho;
- dados importados são confiáveis o suficiente para uso;
- a coordenação acompanha pendências sem assumir controle indevido das unidades;
- as particularidades do Belém ficam concentradas em configuração institucional, não espalhadas pelo código;
- um aviso crítico chega por canal acessível sem depender de improviso manual no WhatsApp;
- uma jornada essencial degrada de forma clara em conexão instável, sem criar confirmação falsa;
- conteúdo externo — transmissão, material oficial ou referência bíblica — pode ser publicado com fonte, licença e audiência explícitas;
- experimentos adjacentes geram evidência de uso/custo/risco sem contaminar dados nem deslocar o núcleo.

### 6.4 Backoffice mockado como primeira fatia de validação

Antes de integrar autenticação, API e banco de dados reais, a primeira fatia de construção será um **backoffice web navegável 100% mockado**. Ele deve usar um único shell modular e dados fictícios para validar navegação, contexto por unidade, permissões aparentes e fluxos prioritários com vários perfis — secretaria local e setorial, tesouraria, pastorado, coordenação, liderança e administração da instância.

A presença da tesouraria no mock serve para validar navegação, isolamento e vocabulário de uma onda futura; **não coloca tesouraria completa no piloto operacional**. Da mesma forma, o seletor de perfis do mock é uma ferramenta de demonstração, não um modelo de autenticação. O detalhamento está na [spec técnica e plano do backoffice mockado](../03-especificacoes/tecnicas/spec-tecnica-backoffice-mockado.md) e a decisão de forma está registrada no [ADR-0001](../04-decisoes/adr-0001-backoffice-unico-modular.md).

## 7. Fora do primeiro corte como produto completo — e presença mínima controlada

Salvo decisão explícita em contrário, ficam fora do primeiro piloto **como produtos completos**:

- tesouraria completa, contribuições digitais e repasses;
- entrada/saída infantil com operação de check-in crítica;
- catálogo completo de pregadores e marketplace de convites;
- acervo teológico, kits compartilhados e biblioteca editorial ampla;
- patrimônio, reservas avançadas e manutenção;
- operações comerciais de SaaS e repasses comerciais;
- app nativo novo nas lojas antes de decidir a relação com o ADBELEMSP;
- substituição completa de sistemas existentes;
- chat geral, rede social aberta, marketplace público, Bíblia/Harpa próprias, IA pastoral decisória, transmissão própria, contabilidade completa e sincronização offline universal.

Esses itens permanecem no catálogo para ondas futuras. Estar fora do primeiro corte **não significa ausência de preparação**. O piloto deve carregar uma presença mínima controlada, com escopo limitado e evidência própria:

| Capacidade | Presença mínima controlada | Limite |
|---|---|---|
| WhatsApp e notificações | Um aviso transacional crítico, preferência de canal e fallback de link controlado | Não vira chat geral nem disparo em massa sem opt-in, templates e custo aprovados |
| Transmissão e mídia | Link/incorporação de transmissão existente e pequeno catálogo de conteúdos oficiais | Não constrói streaming/storage próprio nem publica material sem autorização |
| Offline essencial | Cache de conteúdo público, rascunho seguro e retomada explícita em uma jornada | Não confirma localmente ações críticas nem sincroniza toda a operação |
| Pagamentos e contabilidade | Sandbox de pagamento, webhook simulado e layout de exportação validado | Não movimenta dinheiro real nem substitui contabilidade sem homologação |
| Bíblia/Harpa | Referências/deep links para fontes autorizadas e estudo de licenciamento | Não copia nem redistribui obra protegida como conteúdo próprio |
| Mensagens, feed e compartilhamento | Experimento contextual em escala/solicitação, feed institucional e catálogo curado | Não vira rede social, chat aberto ou marketplace público |
| IA assistiva | Experimento privado, dados fictícios, fontes citadas e revisão humana | Não avalia fé, disciplina, doações, risco de afastamento nem decide atendimento |

Cada fatia precisa terminar com uma decisão registrada: continuar, integrar, adiar ou descartar. Se competir por esforço com a jornada crítica do piloto, o núcleo vence.

## 8. Requisitos funcionais macro

O detalhamento de módulos e funcionalidades está na [concepção funcional consolidada](./concepcao-funcional-consolidada.md). Para implementação, cada fatia deve virar spec funcional própria em `docs/03-especificacoes/funcionais/`.

Requisitos transversais:

1. Uma pessoa não deve ser recadastrada em cada grupo, turma, evento ou unidade.
2. Pessoa, usuário, vínculo eclesiástico, participação, função e permissão são conceitos distintos.
3. Cargo superior não implica acesso automático a dados sensíveis, contribuições, cuidado pastoral ou registros reservados.
4. O contexto aberto — igreja local, gestão setorial ou administração principal — deve estar explícito na interface.
5. Relatórios agregados devem mostrar cobertura e data de atualização, evitando aparência de precisão quando houver lacunas.
6. Operações críticas precisam de auditoria e histórico sem replicar conteúdo sensível em logs.

## 9. Requisitos não funcionais

### 9.1 Privacidade e proteção de dados

- Filiação religiosa é dado pessoal sensível no contexto da LGPD.
- Finalidade, base legal, retenção e responsabilidades devem ser analisadas por processo.
- Dados de crianças e adolescentes exigem avaliação de melhor interesse e minimização.
- Atendimento pastoral, pedidos de oração e motivos delicados de movimentação devem ter visibilidade restrita.
- Documentos, protótipos e testes devem usar dados fictícios.

### 9.2 Segurança e auditoria

- Conta individual por operador; computador compartilhado não deve implicar sessão compartilhada.
- Autenticação reforçada para perfis privilegiados.
- Permissões verificadas no servidor, não apenas escondidas na interface.
- Auditoria de concessões, exportações, documentos, alterações críticas e ações administrativas.
- Backups restauráveis com teste de restauração e procedimento de incidente.

### 9.3 Operação e usabilidade

- Operação leve em conexão instável e dispositivos modestos.
- Estados offline devem ser claros; não confirmar localmente ações que exigem consistência imediata.
- Interface simples para pessoas com baixa familiaridade digital.
- Possibilidade de atendimento assistido e listas impressas durante transição.
- Evitar complexidade distribuída prematura; usar integrações para capacidades genéricas quando adequado.

### 9.4 Portabilidade e adaptação entre ministérios

- O núcleo deve modelar ministério/organização raiz, unidades, vínculos, papéis e processos sem nomes ou hierarquias fixos da AD Belém.
- Tema, brasão, domínio, vocabulário, modelos documentais, fluxos homologados, integrações e recursos habilitados devem compor um pacote de adaptação da instância.
- O piloto pode operar um único ministério por instância/banco; não é requisito construir multi-tenancy compartilhado. Ainda assim, dados, permissões e deployment precisam ter fronteira explícita para permitir instância independente ou evolução futura.
- Forks devem ser exceção. Divergências devem ser resolvidas primeiro por configuração, composição de módulos ou pontos de extensão estáveis.
- Nenhum compartilhamento de dados entre ministérios deve ser presumido; autoridade, contrato e tratamento de dados são próprios de cada instância.

## 10. Dependências e integrações

Dependências críticas antes de implementar o piloto:

1. **Diagnóstico do ADBELEMSP:** cobertura, adoção, dados, fluxos, contratos, exportações e APIs.
2. **Fonte oficial por domínio:** onde se altera membro, agenda, documento, lançamento financeiro e demais dados.
3. **Organograma homologado:** setores, sedes setoriais, igrejas, campos e responsáveis.
4. **Modelos reais de documentos:** cartas, certificados, transferências e autoridades emissoras.
5. **Política de acesso:** papéis, escopos, exceções e revisão.
6. **Responsáveis operacionais:** secretaria, tesouraria, liderança, curadores e suporte.
7. **Inventário de adaptação ministerial:** quais regras, textos, modelos, hierarquias, integrações e elementos visuais são específicos da instância AD Belém.

Ordem preferencial de integrações: CSV/PDF e links; e-mail transacional; calendário e notificações multicanal; provedores externos de vídeo/conteúdo e fontes licenciadas quando houver autorização; pagamentos/conciliação/exportação contábil primeiro em sandbox e só depois em produção homologada; integrações com sistemas existentes somente quando houver disponibilidade e autorização.

## 11. Métricas de sucesso do piloto

Métricas propostas, a calibrar após medição inicial:

| Dimensão | Métrica |
|---|---|
| Adoção | Unidades com ao menos uma rotina real concluída por semana |
| Secretaria | Tempo médio para atender a rotina escolhida; pedidos reabertos |
| Dados | Percentual de cadastros importados conferidos; duplicados resolvidos |
| Participação | Confirmações de escala concluídas; visualizações de agenda que geram ação |
| Comunicação | Avisos importantes com confirmação de ciência quando necessária |
| Governança | Pendências entre unidades resolvidas no prazo combinado |
| Segurança | Revisões de acesso concluídas; incidentes de acesso indevido |
| Suporte | Dúvidas recorrentes por unidade; tempo de resolução |
| Capacidades adjacentes | Entrega/utilidade do aviso transacional, acesso ao conteúdo/transmissão, retomada em conexão instável e decisão registrada por experimento |

Não usar abertura de notificação como prova de leitura nem frequência como medida de espiritualidade.

## 12. Riscos e mitigações

| Risco | Impacto | Mitigação |
|---|---|---|
| Duplicar o que o ADBELEMSP já resolve | Retrabalho, resistência e custo | Diagnóstico antes de construir; fonte oficial por domínio |
| Escopo amplo demais | Atraso e baixa qualidade | Núcleo fechado; novas ideias não viram produtos completos no piloto, mas capacidades adjacentes entram apenas como presença mínima controlada com dono, limite e decisão |
| Permissões inadequadas | Perda de confiança e risco legal | Matriz de acesso, testes de isolamento e auditoria |
| Dados importados ruins | Operação inviável | Importação assistida, validação, amostra e correção controlada |
| Baixa adoção local | Piloto inconclusivo | Treinamento, atendimento assistido e escolha de rotinas com dor real |
| Diferenças entre igrejas | Regras rígidas não aderem | Separar exigência institucional de preferência local |
| Promessas públicas antecipadas | Expectativa incorreta | Comunicação como proposta/piloto; matriz de mensagens aprovada |
| Acoplamento ao Belém | Reescrita ou fork difícil de manter ao atender outro ministério | Tokens semânticos, configuração versionada, hierarquia modelável e inventário de dependências específicas |

## 13. Decisões pendentes

As decisões abaixo estão registradas também no [log de decisões](../04-decisoes/decision-log.md):

1. Relação operacional entre administração principal, setores, Sedes Setoriais e demais igrejas.
2. Estrutura e autonomia dos campos.
3. Fluxos reais de documentos, cartas e transferências.
4. Fonte oficial por domínio e relação com sistemas existentes.
5. Autoridade e critérios para credenciamento de pregadores.
6. Política editorial para acervo e materiais.
7. Matriz final de acesso a dados sensíveis.
8. Contratante, modelo comercial e responsabilidades de suporte.
9. Distribuição do app Flutter, adoção do Flutter Web e possível integração com o ADBELEMSP.
10. Rotina administrativa escolhida para o piloto.
11. Modelo de adaptação para outros ministérios: configuração por instância, extensão ou fork.
12. Estratégia de canais de comunicação, incluindo WhatsApp oficial, push, caixa de avisos e mensagens contextuais.
13. Licenciamento e integração de Bíblia, Harpa, transmissões e conteúdo editorial.
14. Provedor de pagamentos, conciliação e formato de exportação contábil.
15. Limites éticos, jurídicos e editoriais para IA assistiva.
16. Escopo de offline essencial por rotina e política de conflito/confirmação.
17. Limites de interações sociais e compartilhamento, incluindo feed, comentários, kits e eventual marketplace.

## 14. Critérios para sair da fase de PRD

O projeto pode avançar para specs implementáveis quando:

- [ ] houver patrocinador institucional identificado;
- [ ] o recorte do piloto e as unidades participantes forem indicados;
- [ ] o diagnóstico inicial do ADBELEMSP estiver documentado;
- [ ] uma rotina administrativa ponta a ponta for escolhida;
- [ ] a matriz inicial de papéis e acessos for validada;
- [ ] os critérios de sucesso forem aceitos pelos participantes;
- [ ] as primeiras specs funcionais tiverem sido criadas a partir dos templates.

## 15. Referências

- [Perfil institucional AD Belém](../01-ideacao-e-pesquisa/perfil-institucional-ad-belem.md)
- [Pesquisa de mercado e concepção inicial](../01-ideacao-e-pesquisa/pesquisa-mercado-e-concepcao-inicial.md)
- [Concepção funcional consolidada](./concepcao-funcional-consolidada.md)
- [Guia de documentação](../00-como-documentar/modelo-de-documentacao.md)
