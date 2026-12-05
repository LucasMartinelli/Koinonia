# Concepção funcional consolidada — plataforma integrada AD Belém

> **Camada:** produto · **Tipo:** concepção funcional consolidada e catálogo de referência · **Status:** fonte detalhada para PRD e futuras specs
>
> Documento de concepção funcional. Consolida a pesquisa inicial e as ideias discutidas nesta conversa. Organiza **43 funcionalidades em 15 módulos**, com usuários, níveis institucionais, interfaces, limites de acesso, dependências e evolução.
>
> Projeto interno: **Koinonia**. A experiência apresentada às igrejas e aos membros deve usar a identidade do ministério contratante — na primeira instância, a **AD Belém** — e, quando autorizado, do setor ou da igreja. O núcleo funcional deve permanecer reutilizável por outros ministérios assembleianos.
>
> Status: proposta para validação com secretaria, pastoreado, tesouraria e lideranças. Não é um regimento institucional, escopo contratual fechado nem compromisso de desenvolver todas as funcionalidades no primeiro lançamento.
>
> Relação com o PRD: o [PRD da plataforma integrada](./prd-plataforma-integrada.md) define o recorte proposto do piloto. Este documento preserva o universo funcional completo e serve de base para extrair specs por fatia. Capacidades fora do núcleo podem entrar como presença mínima controlada, mas isso não as transforma em produto completo nem altera prioridades sem decisão registrada.

## 1. Objetivo, problema, impacto e esforço

**Objetivo do pastor:** ter visão confiável, coordenação e menos pendências. **Objetivo da secretaria:** executar rotinas sem recadastro e com menos retrabalho. **Objetivo do membro:** acompanhar a vida da igreja e resolver solicitações com facilidade. Lideranças, professores e tesouraria precisam de ferramentas próprias para suas tarefas.

**Problema central:** informações, materiais, contatos e processos ficam distribuídos entre igrejas, departamentos, sistemas, planilhas e mensagens. O projeto deve validar onde essa fragmentação realmente gera trabalho e prejuízo.

**Impacto esperado:** reduzir tempo administrativo, melhorar coordenação entre unidades, facilitar participação e reutilizar conhecimento produzido pelas igrejas.

**Esforço:** grande para a visão completa; controlável por módulos e implantação em ondas. Integração, migração, regras de acesso e suporte são parte do esforço.

**Escopo institucional inicial:** AD Belém, com piloto em um setor e algumas igrejas, expansão pela capital e demais unidades mediante homologação. A ambição de expansão para o ministério inteiro não pressupõe que todas as unidades tenham a mesma autonomia, contrato ou rotina.

**Adaptação multi-ministério:** o público-alvo é o segmento das Assembleias de Deus, composto por ministérios independentes, cada um com liderança, hierarquia, regras e identidade próprias. Belém é a primeira instância; Santo Amaro, Madureira, Vitória em Cristo e outros podem se tornar instâncias futuras. Essa visão não amplia o piloto: ela exige que regras específicas sejam configuráveis e que o núcleo não carregue o Belém como constante.

## 2. Estrutura da AD Belém: evidência e modelo de trabalho

### 2.1 O que a pesquisa pública sustenta

| Evidência | Fonte institucional | Consequência para o produto |
|---|---|---|
| Há uma Sede do Ministério e setores identificados por número e localidade | [Diretório oficial de locais](https://ad.org.br/locations/) | Separar administração ministerial, setores e locais de culto |
| Um setor reúne igrejas e possui Sede Setorial e direção setorial | [Notícia sobre o Setor 05 — Osasco](https://ad.org.br/transicao-pastoral-no-setor-de-osasco-sp/) | A Sede Setorial precisa coordenar várias unidades, além de sua operação local |
| A comunicação oficial distingue sedes de setores metropolitanos e campos do interior | [Campanha institucional de maio de 2024](https://ad.org.br/participe-da-campanha-sos-rio-grande-do-sul/) | Prever campos na expansão sem impor que sejam idênticos aos setores |
| Uma Sede Setorial mantém conjuntos e atividades de igreja | [Notícia sobre a Sede Setorial de Vila Carrão](https://ad.org.br/despedida-do-pr-narciso-e-apresentacao-do-pr-dario-jose-na-vila-carrao/) | O mesmo local físico pode servir à igreja e à coordenação regional |

As notícias exemplificam a estrutura; seus números históricos não são usados como total atual de igrejas ou setores. A pesquisa não substitui organograma, regimento ou validação das competências de cada secretaria.

### 2.2 Vocabulário adotado

| Conceito | Significado neste documento |
|---|---|
| **Ministério / administração principal** | Nível de coordenação central dentro de uma instância; no piloto, a administração da AD Belém. Não é sinônimo de ministério cliente |
| **Ministério cliente / instância** | Organização independente das Assembleias de Deus atendida por uma implantação do produto; no piloto, a AD Belém. Outros ministérios não são unidades dentro da árvore do Belém |
| **Sede do Ministério** | Igreja que funciona no endereço da administração ministerial e também tem membros, departamentos e cultos próprios; não se confunde com a administração principal |
| **Setor** | Agrupamento administrativo regional de igrejas, com direção e Sede Setorial |
| **Sede Setorial** | Igreja que abriga a coordenação do setor e também tem membros, departamentos e cultos próprios |
| **Igreja** | Unidade de operação cotidiana: cadastro, grupos, agenda, secretaria e demais rotinas habilitadas |
| **Campo** | Tipo de organização citado nas fontes; sua estrutura interna, autonomia e relação administrativa serão homologadas para expansão |
| **Departamento** | Estrutura de atividade ministerial, que pode ter grupos locais e coordenações setoriais/ministeriais |
| **Entidade jurídica / contratante** | Dimensão distinta da organização ministerial; não presumir um CNPJ ou contrato por igreja |
| **Convenção** | Relação institucional a mapear separadamente; não inserir automaticamente como um nível acima da sede no software |

**Princípio estrutural — toda sede é antes uma igreja local.** Toda unidade da hierarquia, seja de qual nível for, opera os fluxos de igreja local: tem seus próprios grupos congregacionais, EBD com salas e superintendência, estrutura de liderança, pastor(es), secretaria, tesouraria, agenda e avisos. A hierarquia é **aditiva, não excludente**: a Sede Setorial é uma igreja local completa **que adicionalmente** administra as igrejas do seu setor; a Sede do Ministério é uma igreja local completa **que adicionalmente** administra as sedes setoriais. Consequência de desenho: as especificações dos fluxos locais (F03, F09, F11, F26 e demais) valem para toda unidade — o que se especifica por nível é apenas a **camada administrativa acrescentada** (consolidação, trâmites, homologações, definições top-down), nunca uma repetição dos fluxos locais.

### 2.3 Modelo inicial para o piloto

O modelo operacional inicial é **administração principal → setor → igrejas**, incluindo a Sede Setorial. A Sede Setorial é uma igreja com função adicional de coordenação; não deve gerar dois cadastros da mesma membresia.

```mermaid
flowchart TD
    M["Administração principal"] --> A["Setor A"]
    M --> B["Setor B"]
    A --> AS["Sede Setorial A"]
    A --> AC["Demais igrejas A"]
    B --> BS["Sede Setorial B"]
    B --> BC["Demais igrejas B"]
```

O diagrama representa o recorte do piloto, não o organograma nacional completo. A igreja que funciona na Sede do Ministério e seu eventual vínculo ao Setor 1 também precisam ter operação local identificada, distinta da administração ministerial.

**Exemplo de interface:** uma pessoa autorizada na Sede Setorial pode escolher “Igreja — Sede Setorial” ou “Gestão do setor”. No primeiro contexto ela vê os membros daquela igreja; no segundo, pendências e consolidados das igrejas autorizadas.

**Expansão:** permitir tipos de unidade e vínculos homologados, com vigência. Não impor a todos os campos a sequência campo → setor → igreja. Não criar, por antecipação, um editor irrestrito de hierarquias e regras. A mesma restrição vale entre ministérios: não tratar a árvore da AD Belém como modelo universal nem compartilhar dados apenas por pertencerem ao mesmo segmento denominacional.

### 2.4 Duas dimensões que se cruzam

- **Territorial/administrativa:** igreja, setor/campo, administração principal.
- **Ministerial:** círculo de oração, jovens, adolescentes, EBD, infantil, música, missões e demais departamentos.

Uma coordenação setorial de jovens pode acompanhar os grupos de jovens de várias igrejas. Isso não lhe concede acesso à tesouraria, ao atendimento pastoral ou a todas as fichas pessoais dessas igrejas.

## 3. Interfaces: onde cada trabalho acontece

O produto é integrado, mas não precisa expor a mesma tela para todos. Recomenda-se **um painel web administrativo**, **uma experiência móvel adaptada ao papel** e **acesso público para conteúdos liberados**, com operação comercial separada. Isso é organização de experiência, não decisão sobre quantidade de aplicações técnicas ou frameworks.

| Código | Interface | Uso principal | Dispositivos |
|---|---|---|---|
| **WEB** | Painel administrativo da igreja | Cadastros, documentos, listas, edição de conteúdo, financeiro e configuração | PC/notebook como principal; responsivo para consulta e ações adequadas |
| **SEDE** | Visão setorial ou principal do painel | Pendências entre unidades, governança, publicação regional, aprovações e relatórios agregados | PC/notebook; resumos e aprovações simples também no celular |
| **APP** | Aplicativo/experiência móvel | Agenda, avisos, grupos, escalas, solicitações, biblioteca e ferramentas de cada papel | Celular; tablet; versão web quando adequada |
| **APOIO** | Modo de operação rápida | Chamada de turma, recepção e check-in; retirada infantil com processo próprio | Celular/tablet; estação de atendimento quando necessária |
| **PÚBLICO** | Portal/páginas abertas | Igrejas, horários, eventos públicos, transmissões e conteúdos publicados | Navegador, sem login obrigatório para conteúdo público |
| **OPS** | Operação do fornecedor | Contratos, assinaturas, repasses comerciais, implantação e suporte autorizado | Painel restrito, separado da tesouraria eclesiástica |

**“No PC da igreja” não significa acesso por máquina.** Cada operador tem conta individual, papel e escopo. Computador compartilhado não pode implicar senha coletiva nem acesso a todos os dados.

**“No app do pastor/pregador/líder” não obriga aplicativos distintos.** O mesmo usuário pode ser membro, professor e pregador. Os menus e ações disponíveis acompanham os papéis e o contexto selecionado.

**No painel web administrativo, a mesma regra vale para secretaria, tesouraria, pastorado e coordenação.** A unidade de construção é um único backoffice modular; “perfil” é uma combinação de papel, escopo, departamento, unidade e vigência, não um aplicativo separado nem um enum fixo de segurança. A primeira implementação deve prototipar essas diferenças em um backoffice 100% mockado, com navegação e fluxos adaptados por perfil antes da integração com a API real. Ver [ADR-0001](../04-decisoes/adr-0001-backoffice-unico-modular.md) e [spec do backoffice mockado](../03-especificacoes/tecnicas/spec-tecnica-backoffice-mockado.md).

### 3.1 Experiência móvel por perfil

| Perfil | Prioridades no aplicativo |
|---|---|
| Visitante | Encontrar igreja, horários, eventos públicos, contato e transmissão |
| Membro | Próximos compromissos, avisos, grupos, escalas, inscrições, carteira e solicitações |
| Responsável por criança | Inscrições e autorizações pertinentes ao dependente; sem acesso irrestrito por vínculo familiar |
| Líder/regente | Participantes autorizados, ensaios, escalas, confirmações, avisos e materiais |
| Professor | Turmas, chamada, calendário e materiais selecionados |
| Pastor/dirigente | Resumo autorizado, pendências, convites, compromissos e espaço privado de preparação |
| Pregador | Perfil credenciado, convites, respostas, agenda e esboços privados |
| Equipe infantil/recepção | Operações delegadas do evento/turma, com mínimo de informação necessária |
| Coordenador setorial | Agenda e pendências do seu departamento/setor, com indicadores pertinentes |

Navegação base proposta para membros: **Início / Agenda / Meus grupos / Serviços / Perfil**. Biblioteca, convites e gestão aparecem no local apropriado conforme papel, sem sobrecarregar a entrada do membro comum.

### 3.2 Princípios de experiência

- Poucos passos, vocabulário conhecido, ajuda no contexto e estados claros.
- Formulários tolerantes a erros, confirmação para ações relevantes e possibilidade de corrigir com histórico.
- Conteúdo público acessível por link; não exigir instalação para conhecer um evento.
- Listas imprimíveis e atendimento assistido para quem não usa smartphone.
- Identificar sempre a unidade, o alcance e a pessoa responsável pela ação.
- Personalização controlada de marca, campos e modelos; não criar uma versão distinta de produto por igreja. Entre ministérios, permitir pacotes de adaptação com tema, vocabulário, hierarquia e documentos próprios, sem hard-coding no núcleo.

## 4. Regras de identidade, acesso e circulação de dados

### 4.1 Objetos que não devem ser confundidos

| Objeto | Responsabilidade |
|---|---|
| Pessoa | Identidade básica, sem duplicar por atividade |
| Conta de acesso | Autenticação e recuperação; nem toda pessoa cadastrada precisa de login |
| Vínculo eclesiástico | Igreja e período, com situação segundo regras homologadas |
| Participação | Grupo, turma, evento ou equipe; pode haver várias |
| Nomeação/função | Designação institucional com vigência |
| Permissão | Ação permitida, recurso e escopo; não deriva automaticamente do título eclesiástico |
| Unidade administrativa | Recorte organizacional e delegação |
| Local físico | Endereço onde uma atividade acontece; não define sozinho o proprietário dos dados |
| Entidade jurídica/conta financeira | Responsabilidade contratual e financeira a validar |
| Publicação/compartilhamento | Público autorizado a receber determinado conteúdo |

### 4.2 Política de acesso proposta

A decisão considera **papel + escopo institucional + departamento/recurso + operação + sensibilidade**.

- A igreja local é o limite padrão de isolamento operacional, com acesso entre unidades somente por autorização explícita.
- Setor e administração principal recebem o que é necessário para sua função; agregados não implicam acesso automático a registros individuais.
- Uma igreja não consulta a ficha dos membros de outra por ser vizinha.
- Transferência compartilha o conjunto mínimo aprovado e mantém a proveniência; não copia indiscriminadamente histórico pastoral.
- Esboços privados, pedidos reservados, contribuições individuais e dados de crianças têm regras específicas.
- Contato do pregador é compartilhado conforme preferência e público; disponibilidade não expõe agenda pessoal.
- Administração do software, suporte e operação comercial não equivalem a autoridade pastoral.
- Mudança de função, desligamento ou mudança de unidade deve revisar acessos, delegações e sessões.
- Relatórios históricos respeitam vigência e regra de acesso definida; reorganizar setores não deve reescrever o passado.
- Dados derivados devem indicar unidade de origem, data e completude.

### 4.3 Visibilidade de publicações

Cada evento, aviso ou material define separadamente: **proprietário**, **editores**, **aprovadores quando necessários** e **audiência**.

Audiências propostas: privada; equipe/departamento; igreja; conjunto selecionado de igrejas; setor; ministério; pública. “Disponível no ministério” ainda pode ser restrito a um papel, como professores ou pregadores.

Uma publicação ministerial é referenciada pelas unidades, não recopiada em cadastros independentes. Correções e cancelamentos precisam se propagar.

## 5. Mapa dos módulos

**Legenda:** as funcionalidades F01–F37 mantêm os identificadores da pesquisa anterior; F38–F43 consolidam as ideias de pregadores e recursos ministeriais. A ordem dos módulos não é a ordem de desenvolvimento.

| Módulo | Nome | Funcionalidades |
|---|---|---|
| M01 | Organização institucional, identidade e acessos | F01, F02, F30 |
| M02 | Secretaria, membresia e documentos | F03, F04, F05, F06, F07, F08, F31, F32 |
| M03 | Departamentos, grupos, escalas e ensaios | F09, F10 |
| M04 | Ensino, EBD, EBO, batismo e ministério infantil | F11, F12, F13 |
| M05 | Agenda, eventos, descoberta regional e caravanas | F14, F15, F16, F17 |
| M06 | Comunicação, aplicativo e conteúdo institucional | F18, F19, F20 |
| M07 | Cuidado pastoral, acolhimento e visitas | F21, F22 |
| M08 | Tesouraria, contribuições e repasses eclesiásticos | F23, F24, F25 |
| M09 | Relatórios, indicadores e acompanhamento da rede | F26 |
| M10 | Recursos físicos, patrimônio e manutenção | F27, F28 |
| M11 | Missões e assistência social | F29 |
| M12 | Pregadores credenciados, convites e agenda | F38, F39 |
| M13 | Recursos ministeriais e preparação de sermões | F40, F41, F42, F43 |
| M14 | Implantação, segurança, continuidade e suporte | F33, F34, F35, F36 |
| M15 | Operação comercial do SaaS | F37 |

### 5.1 Matriz de responsabilidades por módulo

Esta matriz resume o alcance; cada acesso depende do papel. “SEDE” é uma visão do painel, não uma autorização genérica. A operação do fornecedor está em OPS.

| Módulo | Igreja local / WEB | Setor / SEDE | Principal / SEDE | APP |
|---|---|---|---|---|
| M01 | Cadastro institucional delegado | Estrutura e delegações do setor | Padrões e vínculos homologados | Conta, perfil e contexto |
| M02 | Cadastros, rol e documentos | Trâmites e pendências atribuídas | Modelos e trâmites de sua competência | Solicitar, acompanhar e receber |
| M03 | Participantes, escalas e ensaios | Coordenação de departamentos | Diretrizes e atividades ministeriais | Confirmar escala e liderar grupo |
| M04 | Turmas, alunos e organização | Coordenação e consolidação | Padrões de ensino e agregados | Chamada, inscrição e materiais |
| M05 | Eventos e logística local | Agenda conjunta e caravanas | Eventos ministeriais | Descobrir, inscrever e confirmar |
| M06 | Conteúdo e avisos locais | Publicação setorial | Publicação institucional | Consumir e responder ações |
| M07 | Atendimento designado | Somente casos atribuídos | Somente casos atribuídos | Pedir e atender com reserva |
| M08 | Lançamentos e fechamento | Contas/repasses autorizados | Consolidação autorizada | Contribuir e ações delegadas |
| M09 | Painéis da igreja | Painéis do setor | Painéis ministeriais | Resumos por papel |
| M10 | Bens e reservas | Compartilhamento autorizado | Inventários autorizados | Solicitar e registrar manutenção |
| M11 | Projetos e execução | Mobilização regional | Campanhas ministeriais | Participar e registrar ações |
| M12 | Consultar e convidar | Credenciar se delegado; organizar | Definir política e credenciar se competente | Perfil, convites e agenda |
| M13 | Criar e reutilizar materiais | Curadoria setorial | Curadoria institucional | Estudar e preparar em privado |
| M14 | Importar, treinar e operar | Acompanhar implantação | Governança e continuidade | Ajuda e preferências |
| M15 | Contrato/extrato se contratante | Contrato/extrato se contratante | Contrato/extrato se contratante | Sem menu geral para membros |

## 6. Catálogo funcional por módulo

Cada ficha informa objetivo, usuários, dor, métrica, primeira versão útil, evolução, dependências, riscos e esforço. WEB/SEDE/APP/APOIO/PÚBLICO/OPS seguem as definições da seção 3. Prioridades são propostas; o recorte do piloto está na seção 10.

O histórico mínimo de alterações e de vínculo necessário a um processo P0 acompanha esse processo, mesmo quando a ampliação do módulo de rol aparece como P1. Dependências de cadastro não exigem desenvolver toda a profundidade do módulo.

### M01 — Organização institucional, identidade e acessos

**Objetivo do módulo:** Definir unidades, responsáveis e permissões sem confundir posição eclesiástica com acesso ao sistema.

**Responsabilidade entre níveis:** Local administra atribuições delegadas; setor administra seu escopo; administração principal mantém padrões e vínculos homologados.

**Regra de desenho:** Um usuário pode atuar na igreja local e no setor. Deve trocar de contexto explicitamente, vendo o alcance de cada ação.

#### F01 — Estrutura de igrejas, setores e campos

Organiza unidades e suas relações administrativas.

- **Onde acessar:** WEB, SEDE.
- **Nível e alcance:** Principal e setor; local consulta e mantém campos delegados.
- **Quem usa e quando:** Sede e secretaria, ao implantar ou reorganizar unidades.
- **Dor e métrica:** Evitar cadastros e relatórios com escopos inconsistentes; medir unidades com estrutura validada.
- **MVP da funcionalidade:** Árvore de unidades, tipos homologados, códigos estáveis, responsáveis e situação.
- **Depois:** Reorganizações com vigência, estruturas paralelas regionais e pacotes de estrutura por ministério.
- **Dependências:** Organograma homologado; cadastro institucional; definição da instância ministerial.
- **Risco e mitigação:** Não presumir que campo e setor sejam equivalentes, que convenção seja sede nem que a árvore da AD Belém sirva para outro ministério; validar cada vínculo.
- **Esforço / prioridade / classificação:** G / P0 / Adaptação central.

#### F02 — Papéis e acessos por escopo

Combina função, unidade e departamento para limitar cada ação.

- **Onde acessar:** WEB, SEDE; APP para conta própria.
- **Nível e alcance:** Atribuição no escopo delegado; autenticação em todas as interfaces.
- **Quem usa e quando:** Todos, em cada acesso; sede ao delegar responsabilidades.
- **Dor e métrica:** Evitar acessos excessivos; medir revisões de acesso concluídas e incidentes.
- **MVP da funcionalidade:** Papéis prontos: secretaria, dirigente, tesouraria, líder, professor e membro; escopos explícitos.
- **Depois:** Delegação temporária e poucas exceções aprovadas.
- **Dependências:** 01; identidade de usuários; responsáveis por autorizar.
- **Risco e mitigação:** Cargo superior não dá acesso automático a aconselhamento ou doações individuais; testar isolamento entre igrejas.
- **Esforço / prioridade / classificação:** G / P0 / Fundação.

#### F30 — Obreiros, funções e nomeações

Registra funções eclesiásticas e designações com período e autoridade competente.

- **Onde acessar:** WEB, SEDE; APP para consultar a própria designação.
- **Nível e alcance:** Autoridade responsável pela nomeação; pessoa designada.
- **Quem usa e quando:** Secretaria e liderança em nomeações e mudanças de dirigente.
- **Dor e métrica:** Evitar listas desatualizadas; medir funções com vigência e responsável válidos.
- **MVP da funcionalidade:** Pessoa, função, unidade, vigência e registro de aprovação.
- **Depois:** Credenciais, cursos exigidos e processos de avaliação homologados.
- **Dependências:** 03 e 02; regimento e responsáveis.
- **Risco e mitigação:** Função eclesiástica e permissão de software são dimensões diferentes; desligamentos revogam acesso conforme política.
- **Esforço / prioridade / classificação:** M / P1 / Especializado.

### M02 — Secretaria, membresia e documentos

**Objetivo do módulo:** Resolver cadastros e documentos com histórico consistente e acompanhamento das solicitações.

**Responsabilidade entre níveis:** Secretaria local executa; secretaria setorial analisa as etapas atribuídas; administração principal aprova somente quando a regra institucional exigir.

**Regra de desenho:** A sede de setor mantém o rol da sua igreja separado das consultas agregadas do setor. Transferência não cria uma segunda pessoa.

#### F03 — Membros, congregados, visitantes e famílias

Mantém cadastros relacionados sem obrigar todos a terem conta no app.

- **Onde acessar:** WEB; APP para autocadastro/correção assistida.
- **Nível e alcance:** Local mantém; setor/principal consultam apenas campos e unidades autorizados.
- **Quem usa e quando:** Secretaria na recepção e atualização; membro ao revisar seus dados.
- **Dor e métrica:** Reduzir duplicidade e redigitação; medir duplicados e tempo de atualização.
- **MVP da funcionalidade:** Dados mínimos, contatos, vínculo com igreja, responsáveis legais, importação e revisão assistida.
- **Depois:** Regras adicionais de deduplicação e autocadastro mais amplo.
- **Dependências:** 01–02; critérios de categorias e qualidade dos dados.
- **Risco e mitigação:** Família não equivale a permissão de acesso; não obrigar CPF nem usar telefone compartilhado como identidade única.
- **Esforço / prioridade / classificação:** G / P0 / Recorrente.

#### F04 — Rol e histórico de movimentações

Registra entradas e saídas da membresia com data e motivo padronizado.

- **Onde acessar:** WEB, SEDE.
- **Nível e alcance:** Local registra; setor/principal recebem movimentos ou agregados autorizados.
- **Quem usa e quando:** Secretaria em admissões, batismos, transferências e fechamento estatístico.
- **Dor e métrica:** Eliminar reconstrução manual do rol; medir divergência entre saldo inicial, entradas, saídas e saldo final.
- **MVP da funcionalidade:** Movimentações auditáveis; correções rastreáveis; categorias homologadas.
- **Depois:** Histórico ministerial mais amplo e regras de relatórios externos.
- **Dependências:** 03; definição de quem conta como membro e quando.
- **Risco e mitigação:** Presença, participação em grupo e matrícula não alteram automaticamente a condição eclesiástica; motivos delicados ficam restritos.
- **Esforço / prioridade / classificação:** M / P1 / Especializado.

#### F05 — Aniversários e datas comemorativas

Gera lembretes e listas de celebração com visibilidade escolhida.

- **Onde acessar:** WEB, APP.
- **Nível e alcance:** Local/grupo; publicação só para público autorizado.
- **Quem usa e quando:** Secretaria e líderes semanalmente; membro quando aceitar aparecer.
- **Dor e métrica:** Evitar esquecimento sem trabalho manual; medir uso das listas e preferências respeitadas.
- **MVP da funcionalidade:** Lista mensal por igreja/grupo e exportação; divulgação opcional de dia e mês.
- **Depois:** Mensagens programadas e aniversários de casamento.
- **Dependências:** 03; preferência de publicação.
- **Risco e mitigação:** Não expor ano de nascimento, telefone ou aniversário infantil publicamente por padrão; não disparar mensagens sem configuração.
- **Esforço / prioridade / classificação:** P / P1 / Recorrente.

#### F06 — Documentos e certificados padronizados

Emite documentos a partir de modelos aprovados pela secretaria.

- **Onde acessar:** WEB; APP para pedir e receber.
- **Nível e alcance:** Emissor local/setorial/principal conforme o tipo documental.
- **Quem usa e quando:** Secretaria em cartas, batismo, apresentação de crianças e declarações.
- **Dor e métrica:** Reduzir erros e tempo de emissão; medir tempo e reemissões.
- **MVP da funcionalidade:** Dois ou três modelos validados, PDF, numeração e histórico.
- **Depois:** Modelos adicionais e integração de assinatura eletrônica conforme exigência.
- **Dependências:** 03–04; modelos reais; autoridade emissora.
- **Risco e mitigação:** PDF não equivale a assinatura aceita; restringir consulta de autenticidade e impedir versões obsoletas.
- **Esforço / prioridade / classificação:** M / P0 recortado / Especializado.

**Configuração de domínio AD Belém:** correção informada pelo usuário em 05/12/2026 — o certificado de batismo é emitido pela secretaria da igreja local. A matriz documental deve distinguir esse certificado da ficha de batismo, da ata ou registro interno da cerimônia e da movimentação que atualiza o rol.

#### F07 — Transferência entre igrejas

Acompanha solicitação, análise e recebimento de uma mudança de vínculo.

- **Onde acessar:** WEB, SEDE, APP.
- **Nível e alcance:** Membro solicita; origem/destino e aprovadores definidos executam.
- **Quem usa e quando:** Secretarias de origem e destino; setor nas etapas realmente exigidas.
- **Dor e métrica:** Evitar perda de documentos e dupla contagem; medir prazo e pendências.
- **MVP da funcionalidade:** Fluxo fixo homologado, estados, responsáveis, comprovante e confirmação de recebimento.
- **Depois:** Transferências externas e exceções após validar regras.
- **Dependências:** 01–04 e 06; integração ou migração do cadastro existente.
- **Risco e mitigação:** Não copiar notas pastorais; não fundir homônimos automaticamente; definir a data exata de mudança do vínculo.
- **Esforço / prioridade / classificação:** G / P0 se houver lacuna / Adaptação central.

#### F08 — Central de solicitações à secretaria

Permite pedir documentos e correções e acompanhar o andamento.

- **Onde acessar:** APP, WEB, SEDE.
- **Nível e alcance:** Solicitante acompanha; secretaria responsável resolve.
- **Quem usa e quando:** Membro ao solicitar; secretaria diariamente.
- **Dor e métrica:** Reduzir perguntas repetidas no WhatsApp; medir prazo e pedidos reabertos.
- **MVP da funcionalidade:** Tipos limitados, protocolo, responsável, status e atendimento presencial assistido.
- **Depois:** Prazos por tipo, distribuição e integrações.
- **Dependências:** 02–03 e 06; rotina de atendimento.
- **Risco e mitigação:** Não abrir um canal sem responsável; expor ao solicitante somente informações pertinentes ao pedido.
- **Esforço / prioridade / classificação:** M / P1 / Especializado.

#### F31 — Atas, circulares e acervo administrativo

Organiza documentos institucionais com versão e acesso por função.

- **Onde acessar:** WEB, SEDE; APP para consultar documentos liberados.
- **Nível e alcance:** Acesso por documento, unidade e função.
- **Quem usa e quando:** Secretarias e líderes em reuniões e consultas.
- **Dor e métrica:** Evitar uso de documento antigo; medir documentos com versão e proprietário definidos.
- **MVP da funcionalidade:** Pastas por unidade/tipo, versão aprovada, busca e acesso restrito.
- **Depois:** Assinaturas, pautas, deliberações e retenção automatizada.
- **Dependências:** 02; política documental e responsáveis.
- **Risco e mitigação:** Atas podem conter dados sensíveis; não publicar integralmente para todos os membros.
- **Esforço / prioridade / classificação:** M / P2 / Especializado.

#### F32 — Carteira de membro digital

Exibe identificação institucional e validação limitada de autenticidade.

- **Onde acessar:** APP, WEB; PÚBLICO só na validação mínima autorizada.
- **Nível e alcance:** Titular e secretaria emissora; consulta externa sem ficha completa.
- **Quem usa e quando:** Membro ao se identificar; secretaria ao emitir ou revogar.
- **Dor e métrica:** Reduzir reemissão manual; medir carteiras válidas e solicitações resolvidas.
- **MVP da funcionalidade:** Dados mínimos, validade e revogação, preferindo integração ao recurso existente.
- **Depois:** Impressão e credenciais de funções específicas.
- **Dependências:** 03–04; padrão institucional; integração disponível.
- **Risco e mitigação:** QR público não abre ficha pessoal; carteira vencida deve ser claramente identificada; evitar reconstruir o que já atende.
- **Esforço / prioridade / classificação:** M / P1 se houver lacuna / Especializado.

### M03 — Departamentos, grupos, escalas e ensaios

**Objetivo do módulo:** Organizar trabalho semanal de líderes, professores, músicos e voluntários.

**Responsabilidade entre níveis:** Grupos locais e coordenações setoriais/ministeriais usam o mesmo núcleo, com escopos diferentes.

**Regra de desenho:** Configurar tipos de departamento e nomes locais; uma pessoa pode integrar vários grupos. Conflitos aparecem sem revelar compromissos privados.

#### F09 — Departamentos e grupos

Organiza participantes e lideranças de senhoras, jovens, adolescentes, música e outros grupos.

- **Onde acessar:** WEB, APP, SEDE.
- **Nível e alcance:** Grupos locais; coordenações setoriais e principais com delegação.
- **Quem usa e quando:** Líderes semanalmente; coordenação setorial em atividades conjuntas.
- **Dor e métrica:** Eliminar listas paralelas; medir grupos com lista e responsável atualizados.
- **MVP da funcionalidade:** Tipos padronizados, nomes locais, líderes, participantes e avisos vinculados.
- **Depois:** Coordenação de grupos interigrejas e histórico de funções.
- **Dependências:** 01–03; taxonomia ministerial validada.
- **Risco e mitigação:** Não transformar cada departamento em um produto separado; permitir múltiplos grupos por pessoa sem duplicar cadastro.
- **Esforço / prioridade / classificação:** M / P0 / Recorrente.

#### F10 — Escalas de serviço e ensaios

Organiza tarefas, confirmações e horários de equipes e conjuntos.

- **Onde acessar:** APP e WEB; SEDE para equipes setoriais.
- **Nível e alcance:** Líder monta e ajusta; participante confirma; coordenação acompanha seu alcance.
- **Quem usa e quando:** Líderes, regentes, músicos, recepção e voluntários antes dos encontros.
- **Dor e métrica:** Reduzir faltas e conflitos; medir escalas confirmadas e substituições de última hora.
- **MVP da funcionalidade:** Escala manual, função, confirmação/recusa, ensaio e alerta de conflito de horário.
- **Depois:** Trocas aprovadas, rodízios quando aplicáveis à equipe/função e distribuição automática.
- **Dependências:** 09; agenda; vínculo de participantes.
- **Risco e mitigação:** Líder não deve visualizar agenda privada de outro grupo; alertar indisponibilidade sem revelar sua causa.
- **Esforço / prioridade / classificação:** M / P0 recortado / Recorrente.

### M04 — Ensino, EBD, EBO, batismo e ministério infantil

**Objetivo do módulo:** Apoiar ensino e atividades infantis com processos adequados a cada modalidade.

**Responsabilidade entre níveis:** Professor opera sua turma; superintendência local coordena; setor e administração principal recebem consolidados autorizados.

**Regra de desenho:** EBD, EBF e EBO compartilham pessoas e materiais, mas preservam calendário, matrícula e regras próprias. Retirada infantil depende de procedimento presencial.

#### F11 — EBD

Gerencia turmas, professores, alunos e chamadas da Escola Bíblica Dominical.

- **Onde acessar:** APP, APOIO, WEB, SEDE.
- **Nível e alcance:** Professor na turma; superintendência local; agregados setoriais/principais.
- **Quem usa e quando:** Superintendência e professores aos domingos e no fechamento mensal.
- **Dor e métrica:** Reduzir chamada e relatório manual; medir turmas com presença lançada e tempo de fechamento.
- **MVP da funcionalidade:** Classes, matrícula, responsáveis, calendário trimestral, chamada e relatório por igreja.
- **Depois:** Demanda de revistas, relatórios setoriais, materiais e avaliações quando adotadas.
- **Dependências:** 03 e 09; categorias etárias e rotina reais.
- **Risco e mitigação:** Não medir espiritualidade pela frequência; não distribuir revistas ou conteúdos protegidos sem autorização.
- **Esforço / prioridade / classificação:** M / P1 / Recorrente.

#### F12 — EBF e proteção na entrada e saída infantil

Organiza inscrições, turmas e entrega de crianças a responsáveis autorizados.

- **Onde acessar:** APOIO, WEB; APP para responsável.
- **Nível e alcance:** Equipe infantil autorizada; coordenação do evento; responsáveis vinculados.
- **Quem usa e quando:** Coordenação infantil e recepção durante EBF e atividades infantis.
- **Dor e métrica:** Reduzir filas e entregas incorretas; medir tempo de entrada e exceções de retirada.
- **MVP da funcionalidade:** Cadastro do responsável, autorização de retirada, lista de turma, check-in/out e procedimento de contingência.
- **Depois:** Etiquetas, pré-check-in, oficinas e integração de equipamentos.
- **Dependências:** 03, 02, eventos e processo presencial treinado.
- **Risco e mitigação:** Um QR isolado não prova autorização; dados de saúde mínimos, acesso restrito e protocolo para divergências.
- **Esforço / prioridade / classificação:** G / P1 condicionado / Especializado.

#### F13 — Preparação para batismo, discipulado e EBO

Acompanha inscrições e etapas de forma adequada a cada modalidade de ensino. No batismo, cobre a preparação local do candidato e sua transição para o evento batismal.

- **Onde acessar:** WEB, APP, SEDE.
- **Nível e alcance:** Turmas locais ou setoriais/principais conforme organização.
- **Quem usa e quando:** Pastor/dirigente local ou obreiro designado na condução do pré-batismo; secretaria ao inscrever e acompanhar candidatos; organizador do batismo ao receber as listas.
- **Dor e métrica:** Evitar listas e pré-requisitos perdidos; medir inscrições completas, pendências resolvidas e candidatos reconciliados após a cerimônia.
- **MVP da funcionalidade:** Turmas, encontros, presença, validação humana de conclusão, lista de candidatos aptos, encaminhamento ao evento batismal e reconciliação pós-evento.
- **Depois:** Cursos adicionais, certificados de conclusão, materiais aprovados e integração com transporte/caravanas.
- **Dependências:** 03, 06 e base de ensino; critérios institucionais.
- **Risco e mitigação:** Conclusão de curso não autoriza automaticamente batismo ou função; decisão eclesiástica continua com a liderança.
- **Esforço / prioridade / classificação:** M / P1 / Recorrente.

**Configuração de domínio AD Belém:** o fluxo de batismo segue a correção registrada na pesquisa operacional — calendário em geral trimestral, candidatura e preparação na igreja local, deslocamento/acompanhamento local, reconciliação dos batizados e certificado emitido pela secretaria local. O núcleo deve permitir outras cadências, organizadores e responsáveis. [Fluxo operacional do batismo](../01-ideacao-e-pesquisa/operacao-ad-belem/secretaria-e-sistemas.md#batismo-e-ingresso-no-corpo-de-membros)

### M05 — Agenda, eventos, descoberta regional e caravanas

**Objetivo do módulo:** Conectar a programação das igrejas e facilitar participação na rede.

**Responsabilidade entre níveis:** Organizador mantém o evento; setor e administração principal publicam programações no próprio alcance; membro encontra o que pode visualizar.

**Regra de desenho:** Separar dono do evento, organizadores colaboradores, lugar físico e público-alvo. Evento do setor realizado numa igreja continua sendo um único evento setorial.

#### F14 — Agenda integrada de cultos e atividades

Reúne programações locais, setoriais e ministeriais com origem e público explícitos. Na configuração AD Belém, a Ceia é recorrência em geral mensal da igreja local, normalmente num domingo definido pelo pastor/dirigente local; a agenda deve permitir exceções e remanejamentos sem duplicar o evento em cada nível. [Ceia como recorrência local](../01-ideacao-e-pesquisa/operacao-ad-belem/cultos-e-praticas.md#ceia-como-recorrência-local)

- **Onde acessar:** WEB, SEDE, APP, PÚBLICO.
- **Nível e alcance:** Cada organizador publica em seu escopo; audiência é independente do local físico.
- **Quem usa e quando:** Membros diariamente; secretarias e líderes no planejamento.
- **Dor e métrica:** Reduzir desencontros; medir eventos atualizados e conflitos resolvidos.
- **MVP da funcionalidade:** Grade configurável por unidade com presets não impositivos, tipos locais, recorrências semanais/mensais/diárias finitas ou indefinidas, exceções/remanejamento, cancelamento e publicação por escopo. O recorte local de cultos, séries e delegação departamental está na [SPEC-F14](../03-especificacoes/funcionais/spec-f14-programacao-cultos-e-agenda-local.md).
- **Depois:** Reservas de recursos e planejamento anual conjunto.
- **Dependências:** 01, 02 e 09; editores por unidade.
- **Risco e mitigação:** Evento geral deve ser publicado uma vez e referenciado localmente; evitar cópias divergentes.
- **Esforço / prioridade / classificação:** M / P0 / Recorrente.

#### F15 — Eventos e igrejas próximos

Mostra programações autorizadas para descoberta por bairro, setor ou distância.

- **Onde acessar:** APP, PÚBLICO; WEB para cadastro dos locais.
- **Nível e alcance:** Descoberta entre unidades somente de programações autorizadas.
- **Quem usa e quando:** Membros e visitantes ao procurar culto, congresso ou atividade próxima.
- **Dor e métrica:** Facilitar participação entre igrejas; medir visualizações que geram rotas ou inscrições.
- **MVP da funcionalidade:** Lista por bairro/setor/data/tema; endereço validado; localização opcional.
- **Depois:** Mapa, raio de distância e seguir igrejas/departamentos.
- **Dependências:** 14; endereços geocodificados quando necessário; visibilidade.
- **Risco e mitigação:** Estar próximo não dá direito de ver evento restrito; não usar rastreamento contínuo nem mostrar endereço residencial privado.
- **Esforço / prioridade / classificação:** M / P0 em lista / Adaptação central.

#### F16 — Congressos, retiros e inscrições

Controla vagas e participantes de eventos locais ou conjuntos.

- **Onde acessar:** WEB, SEDE, APP, APOIO; PÚBLICO quando permitido.
- **Nível e alcance:** Organização do evento e participante; recepção com acesso limitado.
- **Quem usa e quando:** Organização e membros durante inscrição e recepção.
- **Dor e métrica:** Reduzir planilhas e lotação excedida; medir inscrições concluídas e tempo de check-in.
- **MVP da funcionalidade:** Inscrição gratuita, limite de vagas, lista, confirmação e presença.
- **Depois:** Pagamentos, lotes, lista de espera, cancelamentos e certificados.
- **Dependências:** 03 e 14; políticas de inscrições; provedor quando houver cobrança.
- **Risco e mitigação:** Inscrição de visitante não o torna membro; pagamentos exigem conciliação e regras claras de devolução.
- **Esforço / prioridade / classificação:** M / P1 / Recorrente.

#### F17 — Caravanas e delegações

Organiza a participação coletiva de igrejas em eventos maiores.

- **Onde acessar:** WEB, APP, SEDE.
- **Nível e alcance:** Responsável pela caravana, participantes e organizador dentro da necessidade.
- **Quem usa e quando:** Líderes de jovens, senhoras e secretaria em congressos e viagens; secretaria/pastorado local ao organizar deslocamento e acompanhamento de candidatos ao batismo.
- **Dor e métrica:** Reduzir listas desencontradas; medir ocupação e participantes confirmados.
- **MVP da funcionalidade:** Responsável, ponto de saída, lista por veículo e confirmação.
- **Depois:** Hospedagem, parcelas, autorizações e vagas por igreja.
- **Dependências:** 16; responsáveis legais quando aplicável.
- **Risco e mitigação:** Listas com menores e contatos não são públicas; manter cópia operacional com acesso controlado.
- **Esforço / prioridade / classificação:** M / P2 / Adaptação.

### M06 — Comunicação, aplicativo e conteúdo institucional

**Objetivo do módulo:** Oferecer uma entrada simples para a vida da igreja e avisos pertinentes.

**Responsabilidade entre níveis:** Comunicação local, setorial e principal publica em seu escopo; o aplicativo reúne o conteúdo autorizado para a pessoa.

**Regra de desenho:** Site público, app e painel consomem as mesmas publicações. Materiais reutilizáveis ficam no M13; aqui estão a divulgação e a distribuição.

#### F18 — Avisos segmentados e circulares

Distribui comunicados por igreja, setor, departamento e função.

- **Onde acessar:** WEB, SEDE, APP; PÚBLICO por publicação explícita.
- **Nível e alcance:** Local/setorial/principal; grupos e funções selecionados.
- **Quem usa e quando:** Sede, secretarias e líderes ao avisar ou convocar.
- **Dor e métrica:** Reduzir informação perdida e excesso de mensagens; medir confirmação explícita de ciência quando necessária.
- **MVP da funcionalidade:** Publicação segmentada, validade, caixa de avisos e link compartilhável no WhatsApp.
- **Depois:** Push, resumos, e-mail e WhatsApp oficial integrado.
- **Dependências:** 01, 02, 09; responsáveis editoriais.
- **Risco e mitigação:** Entrega e abertura não provam leitura; evitar duplicidade de avisos e informação sensível na tela bloqueada.
- **Esforço / prioridade / classificação:** M / P0 / Recorrente.

#### F19 — Aplicativo do membro com identidade institucional

Oferece uma experiência simples com conteúdo e serviços relevantes para cada pessoa.

- **Onde acessar:** APP, PÚBLICO; WEB para configuração.
- **Nível e alcance:** Visitante, membro e funções habilitadas com menus distintos.
- **Quem usa e quando:** Membros e visitantes durante a semana.
- **Dor e métrica:** Criar utilidade recorrente; medir uso semanal em ações úteis e conclusão de tarefas.
- **MVP da funcionalidade:** Início, agenda, meus grupos/escalas e perfil; área pública; acesso web pelo celular.
- **Depois:** Publicação nativa nas lojas, notificações avançadas e serviços adicionais.
- **Dependências:** 03, 09, 10, 14 e 18; pacote de identidade visual da instância aprovado; decisão sobre app existente.
- **Risco e mitigação:** Não exigir instalação para ver eventos públicos; não prometer mesma capacidade offline/push em todos os dispositivos; não embutir nome, brasão, cores ou textos da AD Belém nos componentes compartilhados.
- **Esforço / prioridade / classificação:** G / P0 recortado / Recorrente.

#### F20 — Transmissões, notícias e materiais

Centraliza links oficiais, conteúdos e avisos institucionais.

- **Onde acessar:** WEB, SEDE, APP, PÚBLICO.
- **Nível e alcance:** Editor autorizado publica; audiência recebe conteúdo adequado.
- **Quem usa e quando:** Membros ao acompanhar cultos e líderes ao compartilhar conteúdo.
- **Dor e métrica:** Evitar links dispersos; medir acessos úteis e conteúdos desatualizados.
- **MVP da funcionalidade:** Links ou incorporação de transmissão existente; notícias e materiais autorizados.
- **Depois:** Catálogo de pregações, rádio, trilhas e busca.
- **Dependências:** 18–19; canais oficiais; responsável editorial.
- **Risco e mitigação:** Não criar infraestrutura própria de vídeo no início; verificar permissão de uso de músicas, imagens e materiais.
- **Esforço / prioridade / classificação:** P / P1 / Recorrente.

### M07 — Cuidado pastoral, acolhimento e visitas

**Objetivo do módulo:** Encaminhar pedidos e organizar atendimento com registro mínimo.

**Responsabilidade entre níveis:** Solicitante e responsáveis designados veem cada pedido; não existe acesso hierárquico amplo por padrão.

**Regra de desenho:** Permissão para administrar cadastro não concede acesso a pedidos de oração privados ou conteúdo de aconselhamento.

#### F21 — Pedidos de oração e agendamento pastoral

Encaminha pedidos reservados a responsáveis definidos.

- **Onde acessar:** APP e WEB reservado.
- **Nível e alcance:** Solicitante, pastor e equipe explicitamente designada.
- **Quem usa e quando:** Membro ao pedir apoio; pastor/intercessor ao atender.
- **Dor e métrica:** Evitar pedidos esquecidos; medir tempo até acolhimento e encaminhamento.
- **MVP da funcionalidade:** Pedido, público escolhido, responsável e status; registro mínimo de agenda.
- **Depois:** Lembretes e encaminhamento formal entre responsáveis.
- **Dependências:** 02 e 19; equipe com disponibilidade real.
- **Risco e mitigação:** Não criar prontuário pastoral amplo; pedidos privados não sobem na hierarquia por padrão nem aparecem em notificações.
- **Esforço / prioridade / classificação:** M / P2 / Recorrente.

#### F22 — Acolhimento, visitas e novos participantes

Organiza contato e acompanhamento consentido de visitantes e pessoas que pedem visita.

- **Onde acessar:** APP e WEB reservado.
- **Nível e alcance:** Recepção/equipe de acolhimento e responsáveis atribuídos.
- **Quem usa e quando:** Recepção e equipe pastoral após cultos ou solicitação.
- **Dor e métrica:** Evitar perda de contato; medir solicitações acolhidas dentro do prazo combinado.
- **MVP da funcionalidade:** Contato mínimo, interesse, responsável, tarefa e conclusão.
- **Depois:** Percursos de integração e lembretes de acompanhamento.
- **Dependências:** 03 e 02; autorização e rotina de contato.
- **Risco e mitigação:** Não marcar ausência como afastamento espiritual; não produzir pontuação de fé ou deduzir situação familiar.
- **Esforço / prioridade / classificação:** M / P2 / Recorrente.

### M08 — Tesouraria, contribuições e repasses eclesiásticos

**Objetivo do módulo:** Organizar movimentações e prestação de contas entre unidades autorizadas.

**Responsabilidade entre níveis:** Tesourarias local, setorial e principal operam seus livros/contas; responsáveis revisam conforme o fluxo aprovado.

**Regra de desenho:** Separar contribuição do membro, transferência entre unidades e cobrança comercial do software. Consolidação não pode contar repasse interno como nova entrada externa.

#### F23 — Tesouraria operacional

Registra entradas, saídas, comprovantes e fechamento por unidade.

- **Onde acessar:** WEB, SEDE; APP para ações rápidas delegadas.
- **Nível e alcance:** Tesouraria e aprovadores no escopo de unidade/conta autorizado.
- **Quem usa e quando:** Tesoureiro diariamente; dirigente no fechamento.
- **Dor e métrica:** Reduzir retrabalho e divergência; medir tempo de fechamento e lançamentos sem comprovante.
- **MVP da funcionalidade:** Contas, categorias aprovadas, entradas/saídas, anexos, revisão e exportação.
- **Depois:** Conciliação OFX/API, orçamento e integração contábil.
- **Dependências:** 01–02; plano de contas; definição de contas e entidades jurídicas.
- **Risco e mitigação:** Não apresentar como substituto de contabilidade; não substituir operação existente antes de validar saldos e fechamento.
- **Esforço / prioridade / classificação:** G / P1 após diagnóstico / Recorrente.

#### F24 — Contribuições digitais

Facilita ofertas e contribuições destinadas à igreja ou campanha correta.

- **Onde acessar:** APP, PÚBLICO; WEB e SEDE para conferência.
- **Nível e alcance:** Contribuinte vê o próprio histórico; tesouraria concilia; líder de grupo não vê valores.
- **Quem usa e quando:** Membro ao contribuir; tesouraria ao conferir recebimentos.
- **Dor e métrica:** Reduzir erro de destinatário e conciliação manual; medir pagamentos confirmados e divergências.
- **MVP da funcionalidade:** Dados institucionais verificados e acesso a meio de pagamento existente.
- **Depois:** Checkout integrado, recorrência, recibos e histórico individual reservado.
- **Dependências:** 23; conta beneficiária verificada; provedor e regras de conciliação.
- **Risco e mitigação:** Mostrar QR não comprova recebimento; não expor valores ao líder de grupo nem criar ranking de doadores.
- **Esforço / prioridade / classificação:** M / P2 / Recorrente.

#### F25 — Repasses e prestação de contas eclesiástica

Controla obrigações entre igrejas, setores e sede conforme regras reais.

- **Onde acessar:** WEB, SEDE; APP para ciência autorizada.
- **Nível e alcance:** Tesourarias de origem e destino e revisores designados.
- **Quem usa e quando:** Tesourarias nos fechamentos periódicos.
- **Dor e métrica:** Evitar diferenças entre devido, pago e recebido; medir pendências e prazo de conferência.
- **MVP da funcionalidade:** Regra homologada, base de cálculo, competência, valor esperado, comprovante e conferência.
- **Depois:** Regras com vigência, ajustes e integração bancária.
- **Dependências:** 23; acordo institucional; entidades e beneficiários.
- **Risco e mitigação:** Não presumir percentuais de exemplo do mercado; evitar dupla contagem de transferências no consolidado.
- **Esforço / prioridade / classificação:** G / P2 / Especializado.

### M09 — Relatórios, indicadores e acompanhamento da rede

**Objetivo do módulo:** Transformar dados dos módulos em pendências e indicadores úteis.

**Responsabilidade entre níveis:** Dirigente vê sua igreja; setor vê seu conjunto; administração principal vê cobertura ministerial dentro dos acordos de acesso.

**Regra de desenho:** Consolidação traz origem, período, completude e data de atualização. Expansão para detalhe exige permissão própria.

#### F26 — Relatórios gerenciais e estatísticos por nível

Consolida dados úteis preservando a qualidade e o escopo de acesso.

- **Onde acessar:** WEB, SEDE, APP.
- **Nível e alcance:** Indicadores filtrados pelo papel e escopo; não há painel universal para membros.
- **Quem usa e quando:** Dirigentes, setores e sede nos acompanhamentos mensais.
- **Dor e métrica:** Evitar relatórios manuais contraditórios; medir completude e tempo de preparação.
- **MVP da funcionalidade:** Cadastro por unidade, cobertura de uso, eventos e pendências; indicação da data da atualização.
- **Depois:** Rol, EBD e finanças consolidados conforme módulos adotados.
- **Dependências:** 01–04; regras de agregação; módulos de origem.
- **Risco e mitigação:** Mostrar quando dados estão incompletos; impedir dupla contagem e ocultar grupos pequenos com risco de reidentificação.
- **Esforço / prioridade / classificação:** M / P0 básico / Recorrente.

### M10 — Recursos físicos, patrimônio e manutenção

**Objetivo do módulo:** Organizar bens e evitar conflitos de utilização.

**Responsabilidade entre níveis:** Responsável local mantém recursos; setor coordena compartilhamento quando autorizado; administração principal consulta inventários previstos.

**Regra de desenho:** Reservar um recurso não muda sua propriedade. Transferência de bem e empréstimo precisam de registros distintos.

#### F27 — Salas, veículos e equipamentos compartilhados

Evita reservas simultâneas de recursos da igreja.

- **Onde acessar:** WEB, APP, SEDE.
- **Nível e alcance:** Responsáveis por recursos e solicitantes autorizados.
- **Quem usa e quando:** Secretaria e líderes ao planejar aulas, ensaios e viagens.
- **Dor e métrica:** Reduzir conflitos de reserva; medir ocorrências e utilização.
- **MVP da funcionalidade:** Recurso, local, responsável, reserva e aprovação simples.
- **Depois:** Manutenção, empréstimos entre igrejas e disponibilidade avançada.
- **Dependências:** 14; inventário mínimo e responsáveis.
- **Risco e mitigação:** Não prometer recurso de outra igreja sem aprovação; registrar cancelamentos.
- **Esforço / prioridade / classificação:** M / P2 / Especializado.

#### F28 — Patrimônio e manutenção

Controla bens, localização e necessidades de manutenção.

- **Onde acessar:** WEB; APP para inventário/manutenção; SEDE.
- **Nível e alcance:** Custodiante local; administração e auditoria no alcance autorizado.
- **Quem usa e quando:** Administração no inventário e na manutenção.
- **Dor e métrica:** Reduzir perda de informação sobre bens; medir inventário atualizado e chamados resolvidos.
- **MVP da funcionalidade:** Cadastro, identificação, localização, responsável e manutenção pendente.
- **Depois:** Etiquetas, movimentação, depreciação e integração contábil.
- **Dependências:** 01–02; inventário inicial.
- **Risco e mitigação:** Inventário inicial é trabalho operacional relevante; distinguir valor contábil de valor estimado.
- **Esforço / prioridade / classificação:** M / P2 / Especializado.

### M11 — Missões e assistência social

**Objetivo do módulo:** Acompanhar projetos e mobilizações sem expor beneficiários.

**Responsabilidade entre níveis:** Equipes autorizadas registram atividades; coordenações acompanham execução e prestação de contas.

**Regra de desenho:** A visibilidade de uma campanha pode ser pública; a lista de atendidos deve ter acesso restrito.

#### F29 — Missões e assistência social

Acompanha projetos, campanhas e atendimentos com registros proporcionais à necessidade.

- **Onde acessar:** WEB, APP, SEDE; PÚBLICO para campanha.
- **Nível e alcance:** Equipe do projeto; gestores; público só recebe dados de divulgação.
- **Quem usa e quando:** Departamentos de missões e ação social nas atividades periódicas.
- **Dor e métrica:** Organizar compromissos e recursos; medir entregas e prestação de contas por projeto.
- **MVP da funcionalidade:** Projetos, responsáveis, calendário e totais de atendimento; registros individuais só quando indispensáveis.
- **Depois:** Estoques de cestas, compromissos missionários e relatórios específicos.
- **Dependências:** 09, 14 e eventualmente 23; regras de acesso próprias.
- **Risco e mitigação:** Não divulgar beneficiários nem situações de vulnerabilidade; evitar cadastro social excessivo.
- **Esforço / prioridade / classificação:** M / P2 / Adaptação.

### M12 — Pregadores credenciados, convites e agenda

**Objetivo do módulo:** Facilitar a escolha de pregadores e acompanhar os compromissos.

**Responsabilidade entre níveis:** Liderança autorizada consulta e convida; autoridade definida credencia; pregador responde pelo app ou web.

**Regra de desenho:** Credenciamento tem emissor, alcance e vigência. A disponibilidade pode ser compartilhada sem publicar detalhes da agenda pessoal.

#### F38 — Catálogo de pregadores credenciados

Reúne pregadores com contatos autorizados e credenciamento institucional de alcance definido.

- **Onde acessar:** WEB, SEDE; APP para consulta autorizada e perfil próprio.
- **Nível e alcance:** Liderança convidante, autoridade credenciadora e pregador.
- **Quem usa e quando:** Pastores, secretarias e organizadores ao procurar pregador para culto, congresso, formação ou encontro.
- **Dor e métrica:** Reduzir dependência de contatos dispersos; medir buscas que viram convites e tempo até encontrar um perfil adequado.
- **MVP da funcionalidade:** Perfil, igreja de vínculo, região, temas, públicos atendidos, contato autorizado, autoridade credenciadora, alcance e vigência; aprovação e retirada rastreáveis.
- **Depois:** Vídeos, materiais, filtros por disponibilidade e histórico de participações autorizado.
- **Dependências:** F01–F03, F30, F34; definição institucional de credenciamento; revisão de perfil pelo pregador.
- **Risco e mitigação:** Não apresentar recomendação local como aprovação de todo o ministério; exibir emissor/alcance/validade e manter justificativas delicadas restritas. Evitar ranking e avaliações públicas por estrelas.
- **Esforço / prioridade / classificação:** M / P1, condicionado à governança / Adaptação.

#### F39 — Agenda do pregador e gestão de convites

Permite ao pregador receber solicitações, negociar informações e confirmar compromissos pelo aplicativo.

- **Onde acessar:** APP e WEB; SEDE quando organizadora.
- **Nível e alcance:** Pregador, secretário delegado e organização do convite.
- **Quem usa e quando:** Pregador, secretário delegado e organizador, desde a solicitação até a realização ou cancelamento.
- **Dor e métrica:** Reduzir mensagens perdidas e conflitos de agenda; medir tempo de resposta, pendências e choques de compromissos.
- **MVP da funcionalidade:** Convite com igreja, organizador, data, horário, local, tema e público; estados solicitado/em conversa/confirmado/recusado/cancelado; indisponibilidade privada e resposta explícita.
- **Depois:** Integração com calendários, lembretes, secretário com delegação temporária, logística de viagem e remarcações coordenadas.
- **Dependências:** F14, F18, F38; identidade do convidante; autoridade para falar em nome da igreja.
- **Risco e mitigação:** Solicitação não reserva definitivamente uma data; confirmação deve validar conflito. Exibir somente disponibilidade autorizada, sem revelar compromissos externos; mudança de data exige nova concordância.
- **Esforço / prioridade / classificação:** M na versão básica; G na versão completa / P1 após catálogo / Adaptação.

### M13 — Recursos ministeriais e preparação de sermões

**Objetivo do módulo:** Reutilizar conhecimento, materiais e orientações entre igrejas e apoiar a preparação ministerial.

**Responsabilidade entre níveis:** Autores criam; curadores locais/setoriais/ministeriais publicam no alcance aprovado; públicos autorizados consultam.

**Regra de desenho:** Biblioteca compartilhada e caderno privado usam infraestrutura comum, com fronteiras explícitas. Rascunho de sermão não entra no acervo por padrão.

#### F40 — Preparação de sermões e estudos

Oferece um espaço privado para referências, anotações, esboços e versões de mensagens.

- **Onde acessar:** WEB e APP privado.
- **Nível e alcance:** Autor; colaboradores somente mediante compartilhamento explícito.
- **Quem usa e quando:** Pastores, pregadores e professores durante estudo, preparação e revisão de suas mensagens.
- **Dor e métrica:** Evitar perda de anotações e facilitar reutilização; medir retorno semanal e recuperação de materiais anteriores.
- **MVP da funcionalidade:** Editor simples, tema, passagem bíblica, público, referências, notas, organização e exportação; compartilhamento desativado por padrão.
- **Depois:** Vincular ao compromisso de pregação, biblioteca pessoal, colaboração autorizada e auxílio opcional de IA na organização/revisão.
- **Dependências:** F02, F34; editor, busca e armazenamento privado; recursos de F41 somente quando autorizados.
- **Risco e mitigação:** Superior hierárquico não lê rascunhos automaticamente; IA não apresenta referência inventada como verificada. Autor revisa interpretação e escolhe o que publicar.
- **Esforço / prioridade / classificação:** M sem IA avançada / P2 / Ferramenta ministerial.

#### F41 — Acervo teológico e de formação

Disponibiliza materiais selecionados por assunto, público e nível de aprofundamento.

- **Onde acessar:** APP, WEB; SEDE para curadoria; PÚBLICO quando liberado.
- **Nível e alcance:** Leitores conforme público; curadores por alcance editorial.
- **Quem usa e quando:** Membros, professores e líderes ao estudar ou preparar atividades; curadores na seleção.
- **Dor e métrica:** Facilitar localização de material adequado; medir consultas recorrentes, buscas sem resultado e utilidade percebida.
- **MVP da funcionalidade:** Documentos e links com autor, fonte, tema, público, descrição, tipo de curadoria, versão e autorização de disponibilização; referências bíblicas e de hinários entram por fontes licenciadas ou deep links autorizados, sem cópia de obra protegida.
- **Depois:** Favoritos, trilhas de estudo, conteúdos relacionados e organização avançada; sem exigir um LMS completo.
- **Dependências:** F02, F18–F19, F34; curadores e política editorial; autorização de distribuição.
- **Risco e mitigação:** Distinguir posição institucional, recomendação e contribuição autoral; não republicar obras sem autorização. Registrar data de revisão e corrigir ou retirar conteúdo com rastreabilidade.
- **Esforço / prioridade / classificação:** M na plataforma, mais esforço editorial / P1 / Recursos ministeriais.

#### F42 — Kits e materiais compartilhados entre igrejas

Permite publicar e reutilizar artes, roteiros e orientações de atividades realizadas por igrejas.

- **Onde acessar:** WEB, APP; SEDE para revisão e distribuição.
- **Nível e alcance:** Autores das igrejas; curadores; líderes habilitados a reutilizar.
- **Quem usa e quando:** Líderes infantis, jovens, senhoras, mídia e organizadores ao planejar uma atividade.
- **Dor e métrica:** Evitar recriação do mesmo trabalho; medir kits efetivamente reutilizados por outras igrejas e tempo economizado relatado.
- **MVP da funcionalidade:** Kit com arquivos editáveis, roteiro, lista de materiais, público/faixa etária, instruções, autoria e condições de reutilização; revisão e alcance de publicação.
- **Depois:** Adaptações vinculadas ao original, comentários moderados, relatos de aplicação, modelos e versões.
- **Dependências:** F09, F34 e base compartilhada de F41; autores e revisores; limites e verificação de arquivos.
- **Risco e mitigação:** Retirar dados pessoais e imagens infantis inadequadas; conferir direito de compartilhar fontes, artes e mídias. Preservar autoria; não liberar upload diretamente para todo o ministério.
- **Esforço / prioridade / classificação:** M / P1, alta entre as novas ideias / Colaboração entre igrejas.

#### F43 — Guias práticos e capacitação de voluntários

Reúne orientações para transmissão, departamento de mídia e outras rotinas operacionais das igrejas.

- **Onde acessar:** APP, WEB; SEDE para curadoria; PÚBLICO quando liberado.
- **Nível e alcance:** Voluntários, líderes, equipe de mídia e responsáveis pelos guias.
- **Quem usa e quando:** Voluntários e líderes ao assumir função, estruturar equipe ou resolver dificuldade.
- **Dor e métrica:** Reduzir dependência de poucas pessoas; medir tarefas concluídas com os guias e dúvidas recorrentes.
- **MVP da funcionalidade:** Guias curtos, checklists e vídeos com pré-requisitos, responsável e revisão; alternativas para começar com estrutura simples.
- **Depois:** Trilhas por função, oficinas, capacitação e encontros entre equipes de igrejas.
- **Dependências:** Base de F41; autores experientes e revisão editorial; integração à ajuda quando pertinente.
- **Risco e mitigação:** Evitar recomendações caras ou desatualizadas; informar estrutura necessária e revisar conteúdo técnico periodicamente. Diferenciar capacitação ministerial de suporte ao software.
- **Esforço / prioridade / classificação:** P/M na plataforma, mais produção editorial / P1; pequeno experimento opcional no piloto / Capacitação.

### M14 — Implantação, segurança, continuidade e suporte

**Objetivo do módulo:** Permitir adoção gradual, dados confiáveis e continuidade de operação.

**Responsabilidade entre níveis:** Equipe de implantação e administradores atuam dentro da delegação; cada igreja tem um campeão local.

**Regra de desenho:** Suporte técnico não recebe acesso permanente irrestrito. Exportações, acessos temporários e restauração precisam de controle e rastreabilidade.

#### F33 — Importação e implantação assistida

Converte cadastros existentes em dados utilizáveis sem exigir trabalho duplicado contínuo.

- **Onde acessar:** WEB, SEDE; OPS com autorização de implantação.
- **Nível e alcance:** Equipe de implantação e secretaria proprietária dos dados.
- **Quem usa e quando:** Secretaria e equipe de implantação no início de cada onda.
- **Dor e métrica:** Reduzir tempo para operar; medir erros de importação e tempo até primeira rotina concluída.
- **MVP da funcionalidade:** Modelo CSV, prévia, validação, duplicados candidatos e conferência de amostra.
- **Depois:** Conectores e migração de históricos conforme necessidade.
- **Dependências:** 01–03; amostra autorizada da origem; mapeamento de campos.
- **Risco e mitigação:** Exportação e APIs existentes são desconhecidas; não presumir acesso ao fornecedor; definir sistema mestre de cada dado.
- **Esforço / prioridade / classificação:** G / P0 / Fundação.

#### F34 — Auditoria, privacidade e continuidade

Protege dados e permite explicar alterações e recuperar a operação.

- **Onde acessar:** WEB, SEDE, OPS; APP para preferências/solicitações próprias.
- **Nível e alcance:** Auditores, responsáveis por privacidade e operadores com permissões distintas.
- **Quem usa e quando:** Administradores autorizados continuamente; responsáveis por privacidade em solicitações.
- **Dor e métrica:** Preservar confiança; medir restauração testada, acessos revisados e tratamento de solicitações.
- **MVP da funcionalidade:** Logs sem conteúdo sensível desnecessário, acessos mínimos, backups com teste, política de retenção e exportação.
- **Depois:** Monitoramento avançado, revisões automáticas e fluxos de direitos mais completos.
- **Dependências:** Todos os módulos; finalidade/base legal por tratamento e responsabilidades.
- **Risco e mitigação:** Filiação religiosa é sensível; consentimento genérico não resolve tudo; avaliar dados infantis conforme melhor interesse.
- **Esforço / prioridade / classificação:** G / P0 / Fundação.

#### F35 — Operação leve e tolerante à conexão ruim

Permite consultar informações e preservar trabalho sem criar conflitos invisíveis.

- **Onde acessar:** Todas as interfaces pertinentes.
- **Nível e alcance:** Resiliência por operação; sem permissão adicional por estar offline.
- **Quem usa e quando:** Secretaria, professores e membros em celulares simples ou internet instável.
- **Dor e métrica:** Reduzir abandono e perda de formulário; medir falhas e operações pendentes.
- **MVP da funcionalidade:** Páginas leves, rascunho seguro, tentativas explícitas e cache de conteúdo público.
- **Depois:** Chamada com sincronização controlada e cache autenticado cuidadosamente limitado.
- **Dependências:** UX, identidade e estados claros; política de dispositivos.
- **Risco e mitigação:** Não prometer todo o sistema offline; tesouraria e retirada infantil exigem consistência e contingência específica.
- **Esforço / prioridade / classificação:** M / P0 básico / Fundação.

#### F36 — Onboarding, treinamento e suporte

Ajuda voluntários a concluir tarefas e indica quem resolve cada dúvida.

- **Onde acessar:** WEB, SEDE, APP, OPS.
- **Nível e alcance:** Ajuda por papel; suporte e campeão local acompanham o que lhes foi atribuído.
- **Quem usa e quando:** Secretarias, líderes e campeão local na adoção e troca de voluntários.
- **Dor e métrica:** Reduzir dependência da equipe técnica; medir tarefas concluídas sem ajuda e chamados recorrentes.
- **MVP da funcionalidade:** Checklist por papel, vídeos curtos, ajuda contextual e canal de suporte com responsável.
- **Depois:** Base de conhecimento e acompanhamento de implantação por setor.
- **Dependências:** Papéis, processos estabilizados e equipe de suporte.
- **Risco e mitigação:** Não deixar homologação depender apenas de usuários experientes; testar com voluntários com pouca familiaridade digital.
- **Esforço / prioridade / classificação:** M / P0 / Fundação.

### M15 — Operação comercial do SaaS

**Objetivo do módulo:** Administrar contratos, assinaturas, instâncias ministeriais e participação recorrente de canais.

**Responsabilidade entre níveis:** Operação comercial e contratantes/beneficiários autorizados; fora das rotinas de membros.

**Regra de desenho:** Módulo administrativo separado da tesouraria eclesiástica; nenhum percentual é tratado como regra fechada sem contrato.

#### F37 — Assinaturas do SaaS e repasses comerciais

Controla contratos e participação recorrente do canal separadamente do dinheiro da igreja.

- **Onde acessar:** OPS; WEB/SEDE para extrato contratual autorizado.
- **Nível e alcance:** Fornecedor, contratante e beneficiário; sem acesso pelo app geral de membros.
- **Quem usa e quando:** Operação do SaaS e contratante em cada competência.
- **Dor e métrica:** Evitar diferenças de cobrança e comissão; medir divergências entre recebido, devido e repassado.
- **MVP da funcionalidade:** Contratante, instância/ministério, unidades cobertas, valor, regra com vigência e extrato conferido.
- **Depois:** Cobrança automática e divisão de pagamentos quando justificadas.
- **Dependências:** Contrato e beneficiários aprovados; meio de cobrança.
- **Risco e mitigação:** Não misturar comissão comercial com dízimos ou repasse eclesiástico; acesso reservado e termos transparentes.
- **Esforço / prioridade / classificação:** M / P1; controle manual no piloto / Operação comercial.

## 7. Fluxos integrados prioritários

Os fluxos abaixo são propostas de experiência. Etapas e aprovadores precisam ser homologados; não representam o procedimento oficial já confirmado.

### 7.1 Documento ou transferência

| Etapa | Ação | Interface | Responsabilidade |
|---|---|---|---|
| Solicitação | Membro pede; secretaria pode registrar presencialmente | APP ou WEB | Identificar solicitante e tipo |
| Triagem | Conferir dados e documentos mínimos | WEB | Secretaria de origem |
| Aprovação | Encaminhar somente aos níveis exigidos | WEB/SEDE; ação móvel quando adequada | Autoridade definida para aquele documento |
| Recebimento | Confirmar destinatário e vínculo no caso de transferência | WEB/SEDE | Secretaria de destino |
| Conclusão | Entregar documento/status e atualizar vínculo na data definida | APP e WEB | Emissor e recebedor conforme regra |
| Auditoria | Preservar histórico e resolver correções | WEB/SEDE restrito | Revisores autorizados |

Não obrigar toda solicitação a subir até a administração principal. Carta de recomendação, transferência e certificado têm efeitos diferentes. Não publicar documento sensível em link aberto nem transferir notas de aconselhamento junto ao cadastro.

### 7.2 Evento setorial, grupo e descoberta regional

1. Organizador setorial cria uma programação e define igreja anfitriã, público e colaboradores.
2. A igreja anfitriã confirma espaço e recursos quando necessário.
3. Líderes locais recebem as tarefas ou convites de seus grupos.
4. Participantes confirmam no app; inscrições e caravanas usam o mesmo evento.
5. Pessoas de outras igrejas veem a programação somente se estiver liberada para elas.
6. Alteração de horário ou cancelamento atualiza agendas e informa os afetados.
7. O setor acompanha execução; a administração principal recebe os indicadores previstos, não listas pessoais irrestritas.

### 7.3 Convite a pregador credenciado

1. Liderança autorizada pesquisa perfis no alcance permitido.
2. O perfil mostra autoridade credenciadora, vigência, temas e contato autorizado.
3. Organizador envia um convite ligado ao evento, com data, horário e local.
4. Pregador responde, pede ajuste ou recusa; pode operar por secretário delegado.
5. A confirmação verifica conflitos e cria/vincula o compromisso uma única vez.
6. Remarcação exige concordância das partes e atualização da agenda.
7. Revogação de credenciamento bloqueia novas ações conforme regra homologada e encaminha convites existentes à liderança responsável; não cancela compromissos silenciosamente.

Não criar marketplace de cachês, ranking de popularidade ou avaliação espiritual. Detalhes de hospedagem e transporte podem surgir depois, sem serem requisito do catálogo inicial.

### 7.4 Kit produzido por uma igreja e utilizado por outra

1. Equipe local prepara arte editável, roteiro, lista de materiais e orientações.
2. Autor identifica fontes, condições de uso, público e imagens/dados que precisam ser removidos.
3. Revisor publica para a igreja, setor ou ministério conforme sua autoridade.
4. Outra equipe encontra o kit por tema, faixa etária e tipo de atividade.
5. A equipe reutiliza e, se permitido, registra adaptação vinculada à versão original.
6. Atualizações, correções e retirada de conteúdo mantêm histórico.
7. A métrica principal é reaproveitamento real entre igrejas, não apenas quantidade de arquivos enviados.

### 7.5 EBD, EBF e segurança infantil

A chamada de EBD pode usar o celular do professor; a secretaria configura turmas pelo painel e a coordenação consulta relatórios. Isso não equivale a controle de retirada de crianças.

Quando houver entrada/saída infantil, incluir responsáveis autorizados, equipe treinada, tratamento de divergências e contingência. Um QR code isolado não comprova que a pessoa está autorizada a retirar a criança. Turmas, eventos e dados de saúde devem expor apenas o necessário.

### 7.6 Tesouraria e consolidação

A unidade registra e revisa seus lançamentos, fecha o período e encaminha a prestação de contas aplicável. O destino confere repasses e divergências. O consolidado identifica movimentos internos para não duplicar receita.

Separar explicitamente:

| Fluxo | Origem e destino | Módulo |
|---|---|---|
| Contribuição religiosa | Pessoa → igreja/campanha | M08 |
| Repasse eclesiástico | Unidade → unidade, segundo regra institucional | M08 |
| Receita do software | Contratante → fornecedor | M15 |
| Participação comercial | Fornecedor → beneficiário contratual | M15 |

Não assumir que um QR publicado ou comprovante enviado seja confirmação bancária. Automação de cobrança, conciliação e repasse vem depois da validação do processo e dos beneficiários.

## 8. Conteúdo e particularidades dos departamentos

| Público/departamento | Rotinas úteis | Conteúdo ou material associado |
|---|---|---|
| Círculo de oração / senhoras | Reuniões, escalas, encontros conjuntos e caravanas | Roteiros, orientações e materiais autorizados |
| Jovens | Cultos, congressos, ensaios, voluntariado e retiros | Artes, estudos, inscrições e kits |
| Adolescentes | Programação, grupos e participação com cuidado de responsáveis quando necessário | Materiais adequados à faixa etária |
| EBD | Classes, professores, matrículas, chamada e fechamento | Materiais selecionados e organização trimestral |
| EBF / infantil | Inscrições, turmas, oficinas e entrada/saída segura | Kits editáveis, roteiros, lista de materiais e orientações |
| Música / coral / orquestra | Funções, ensaios, escalas e apresentações | Repertório e arquivos cuja disponibilização seja autorizada |
| Mídia e transmissão | Escalas, programação e preparação de equipamentos | Guias para começar, checklists e modelos de divulgação |
| Obreiros / EBO | Convocações, formação e encontros | Materiais de estudo e orientações institucionais |
| Missões / ação social | Projetos, campanhas, mobilização e prestação de contas | Materiais de divulgação e relatórios sem exposição de beneficiários |

Esses casos usam capacidades comuns. Não criar um aplicativo ou sistema separado para cada departamento. Regras específicas, como matrícula de EBD e retirada infantil, permanecem especializadas.

### 8.1 Governança da biblioteca compartilhada

M13 reúne três linhas de conteúdo: **acervo teológico**, **kits reutilizáveis** e **guias práticos**. O caderno privado de sermões é uma área distinta com publicação voluntária.

Metadados propostos: título, autor/igreja, curador, versão, formato, assunto, público, faixa etária quando pertinente, requisitos, condições de uso, alcance e data de revisão.

Estados editoriais: rascunho → em revisão → publicado → arquivado/retirado. A sequência pode ser simplificada para publicação local quando houver responsável autorizado. Publicar para todo o ministério exige competência editorial específica.

Responsabilidades: autor responde pelo envio; revisor decide publicação; mantenedor acompanha atualização; liderança institucional define critérios. O software organiza esse trabalho, mas não substitui os curadores.

## 9. Estado das decisões, recomendações e hipóteses

| Tema | Estado | Diretriz |
|---|---|---|
| Foco AD Belém e identidade do cliente | Direção informada pelo usuário | Produto com marca institucional; nome interno não aparece para os usuários finais |
| Adaptação para outros ministérios | Direção informada pelo usuário | Núcleo desacoplado; cada ministério como instância independente com configuração e tema próprios; fork apenas como exceção |
| Sistema integrado e app dos membros | Direção informada pelo usuário | Compartilhar dados e processos, adaptando telas por papel |
| Implantação top-down com piloto | Direção informada pelo usuário | Patrocínio central e execução em ondas |
| Presença de setores, igrejas e administração principal | Sustentada por fontes e contexto do usuário | Modelar contextos distintos de administração |
| Autonomia e estrutura dos campos | Pendente de validação | Não equiparar automaticamente a setor nem impor subordinação detalhada |
| Pregadores, convites, sermões e materiais | Ideias solicitadas para o universo de funcionalidades | Incluídas no catálogo; não presumir todas no MVP |
| Mesma base para acervo, kits e guias | Recomendação de produto | Reutilizar infraestrutura, separar públicos e curadoria |
| Mesmo app com papéis adicionais | Recomendação de experiência | Evitar múltiplos apps sem necessidade comprovada |
| Backoffice único e modular | Direção técnica registrada | Um shell de gestão com navegação por permissões/contexto; construção inicial 100% mockada conforme ADR-0001 |
| Distribuição do app Flutter e adoção do Flutter Web | Decisão técnica pendente | Validar integração ao app existente, lojas e requisitos reais de dispositivo |
| Fluxos documentais e aprovadores | Pendente de descoberta | Observar casos reais e exceções |
| Preço e percentuais de participação | Pendente de formalização | Regras transparentes com vigência; nenhum valor é fixado aqui |
| Prioridades P0/P1/P2 | Proposta inicial | Revisar com dados do piloto e situação dos sistemas existentes |

## 10. Priorização e MVP proposto

### 10.1 Como interpretar as fichas

- **P0:** versão recortada necessária ao piloto proposto.
- **P1:** próxima onda, ou alternativa à rotina escolhida para o piloto.
- **P2:** evolução após validar adoção.
- **P/M/G:** esforço relativo da primeira versão útil; inclui permissões, integração, validação e operação. Não representa número de dias.
- “MVP da funcionalidade” é o mínimo útil daquele recurso; não significa construir os 43 recursos inicialmente.
- A base de segurança e isolamento é requisito para qualquer módulo que entrar.

### 10.2 Três caminhos possíveis

| Caminho | Benefício | Trade-off |
|---|---|---|
| Substituir tudo no início | Controle integral | Risco alto de migração, dependências e atraso para gerar valor |
| Lançar apenas um app | Escopo mais visível e pequeno | Pode duplicar experiência existente e não resolver administração |
| **Núcleo integrado e expansão modular** | Valida valor para secretaria, líderes e membros | Exige escolher processos e definir quem é a fonte oficial de cada dado |

Recomendação: terceiro caminho, com diagnóstico do ambiente atual antes de decidir integração ou substituição.

### 10.3 Núcleo fechado para o primeiro piloto

Hipótese: **um setor com 3–5 igrejas piloto no total, incluindo sua Sede Setorial**, com perfis de diferentes tamanhos e familiaridade digital. O setor coordena o piloto; a Sede Setorial também participa como igreja, sem dupla contagem.

Antes do piloto operacional, um **backoffice navegável 100% mockado** deve validar a experiência dos vários perfis administrativos. Esse mock não amplia o núcleo fechado: tesouraria e demais módulos futuros aparecem apenas para testar navegação, limites de acesso e vocabulário, sem operação real.

1. **M01:** estrutura inicial e permissões.
2. **M02/M14:** cadastro mínimo, importação e conferência.
3. **M03:** grupos e escala simples de uma ou duas equipes.
4. **M05:** agenda, visibilidade e descoberta por lista.
5. **M06:** avisos e experiência móvel enxuta.
6. **M09:** pendências e indicadores básicos de uso/completude.
7. **M14:** auditoria, recuperação, ajuda e treinamento.
8. **Uma rotina administrativa completa:** documentos/transferência, EBD ou relatório periódico, escolhida após observar a dor real.
9. **Uma trilha mínima controlada de capacidades adjacentes:** notificações/WhatsApp, mídia/transmissão por integração, offline essencial, sandbox de pagamentos/contabilidade, referências bíblicas licenciadas, interações contextuais, compartilhamento curado e experimento de IA assistiva — sempre como discovery, spike ou fatia pequena, sem virar produto completo.

O fluxo documental é candidato, não escolha irrevogável. Se já funciona bem no sistema atual, integrar ou escolher outro processo. A trilha adjacente não altera o núcleo fechado: se competir por esforço, cadastro→escala→confirmação→pendência e a rotina administrativa vencem.

### 10.4 Como entram as novas ideias

| Recurso | Entrada sugerida | Condição |
|---|---|---|
| WhatsApp/notificações transacionais | Experimento controlado já no piloto, começando por fallback/sandbox e um aviso crítico | Opt-in, responsável editorial, custo e utilidade medidos; caixa de avisos como referência |
| Transmissão e mídia | Link/incorporação de provedor existente e catálogo mínimo de conteúdos oficiais | Fonte, licença, audiência e validade explícitas; sem infraestrutura própria de vídeo |
| Offline essencial | Fatia de uma jornada do membro com cache público, rascunho seguro e retomada | Política de conflito clara; ação crítica só vale após servidor |
| Pagamentos/exportação contábil | Sandbox e layout validados com tesouraria/contador antes de produção | Webhook idempotente, conciliação simulada e homologação; nada de dinheiro real no experimento |
| Bíblia/Harpa | Deep links/referências licenciadas e estudo de viabilidade desde o discovery | Licença ou autorização explícita; não copiar obra protegida |
| Mensagens contextuais/feed | Protótipo restrito a escala ou solicitação e feed institucional curado | Moderação, retenção e utilidade comprovadas antes de abrir interação |
| Guias e kits | Experimento editorial pequeno; opcional no piloto se a capacidade existente bastar | Uma igreja produz e outra utiliza um material real |
| Acervo teológico | P1 com catálogo inicial e curadoria | Curadoria definida e acervo inicial útil |
| Catálogo de pregadores | P1 | Autoridade, alcance e vigência do credenciamento definidos |
| Convites e agenda básica | Após o catálogo | Lideranças e pregadores dispostos a operar pelo fluxo |
| Preparação de sermões | P2, com rascunho privado simples antes de recursos avançados | Demanda recorrente e privacidade validadas |
| IA assistiva | Experimento privado e fictício, depois de preparação de sermões/acervo mínimos | Fontes citadas, revisão humana, bloqueio de dados sensíveis e decisão D-0027 |
| Marketplace/rede social ampliados | Somente após evidência de interação contextual e catálogo curado | Caso de uso real, moderação e sustentação operacional |

Não expandir o compromisso inicial por haver muitas ideias úteis. A ordem pode mudar se a descoberta mostrar uma dor mais forte; nenhuma entrada desta tabela autoriza produto completo sem decisão registrada.

### 10.5 Fora do primeiro corte como produto completo

Ficam fora do primeiro corte **como produtos completos**: tesouraria completa, conciliação automática, repasses automáticos, segurança infantil sem processo treinado, chat geral, rede social aberta, marketplace público, Bíblia/Harpa próprias, IA pastoral decisória, transmissão própria, editor universal de processos, contabilidade completa e sincronização offline de toda a operação.

A exclusão é de profundidade e compromisso operacional, **não de presença ou avaliação**. Desde o início, essas capacidades devem ter arquitetura preparada, discovery, experimento controlado ou integração mínima conforme a seção 10.4. Recursos já existentes podem ser acessados por link ou integração quando apropriado; conteúdo licenciado só entra com autorização; dados sensíveis não alimentam IA; dinheiro real só entra após homologação.

Operação comercial e implantação ativa em outros ministérios também ficam fora do piloto. A separação entre núcleo e adaptação ministerial, porém, é uma restrição de desenho desde o início.

## 11. Implantação, homologação e adoção

| Fase | Entrega | Critério de avanço |
|---|---|---|
| Descoberta | Patrocinador, mapa institucional, sistemas e processos reais | Responsáveis e escopo documentados |
| Piloto | Núcleo em poucas unidades com rotina semanal | Uso real e ganho medido |
| Validação setorial | Coordenação e consolidação entre unidades | Dados consistentes sem recadastro permanente |
| Padronização | Papéis, importação, treinamento e suporte repetíveis | Nova unidade consegue iniciar pelo playbook |
| Replicação | Segundo setor ou contexto diferente | Exceções resolvidas sem versões próprias do produto |
| Expansão | Ondas para capital e demais unidades homologadas | Capacidade de migração, suporte, acesso e continuidade demonstrada |
| Adaptação a segundo ministério | Provar reuso do núcleo em outra hierarquia e identidade | Configuração, tema e integrações alterados sem reescrever módulos centrais |

Aprovação ministerial viabiliza rollout; não substitui validação operacional. Adotar nomes e fluxos reconhecíveis, designar um campeão por igreja e treinar por tarefa.

**Ganho na primeira semana de uso:** cadastro inicial conferido, agenda publicada, uma escala respondida e uma solicitação concluída. Para materiais, um kit efetivamente reutilizado por outra equipe.

**Janela proposta para observar o piloto:** 6–8 semanas de uso depois da disponibilização, sem confundir com prazo de desenvolvimento.

### 11.1 Métricas de homologação propostas

- 80% das unidades piloto executando a rotina escolhida semanalmente durante quatro semanas.
- Redução de 30% no tempo mediano da tarefa administrativa selecionada, em comparação à linha de base.
- 90% dos eventos amostrados com data, local e responsável corretos.
- 70% de respostas às escalas antes do compromisso.
- Nenhum acesso indevido confirmado nos testes entre unidades/papéis; incidente crítico bloqueia expansão.
- Restauração de backup executada e conferida.
- Suporte medido por recorrência de dúvidas e tempo até resolução.
- Uso útil no app: consultar agenda, responder escala, acompanhar pedido ou reutilizar material.
- Para pregadores: tempo de resposta e convites concluídos sem conflito.

São metas propostas para discussão, não resultados observados ou garantias.

### 11.2 Objeções e respostas operacionais

| Objeção | Resposta concreta |
|---|---|
| “Já temos sistema.” | Mapear lacunas e evitar recadastro; decidir fonte oficial por domínio |
| “Vai aumentar o trabalho.” | Importar dados e eliminar a rotina duplicada quando validada |
| “A sede vai ver tudo.” | Demonstrar permissões, agregados e proteção de registros reservados |
| “Os irmãos não usam app.” | Oferecer acesso web, atendimento assistido e listas imprimíveis |
| “Aqui fazemos diferente.” | Separar exigência institucional de preferência local |
| “E quando a internet cair?” | Contingência por rotina, estados claros e funcionalidade offline limitada |
| “Quem cuida do acervo?” | Definir autores, revisores e calendário de atualização antes da expansão |

## 12. Segurança, privacidade e operação simples

As diretrizes legais citadas na pesquisa anterior continuam como referência: filiação religiosa é dado sensível e o tratamento de dados infantis exige avaliação do melhor interesse. Finalidade, base legal, retenção e responsabilidades devem ser analisadas por processo, não resolvidas por um aceite genérico. Ver [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) e [Enunciado ANPD nº 1/2023](https://bibliotecadigital.mj.gov.br/bitstream/1/10215/2/Enunciado_ANPD_2023_1.html).

Requisitos de concepção:

- Isolamento operacional por igreja e regras explícitas para leitura/ação entre unidades.
- Permissões verificadas no serviço, além da adaptação visual de menus.
- Autenticação reforçada para perfis privilegiados, conta individual e revisão de acessos.
- Auditoria de alterações, concessões, exportações, documentos e ações críticas.
- Registro mínimo de conteúdo sensível; logs não replicam pedidos pastorais ou dados financeiros desnecessários.
- Backups restauráveis, procedimento de incidente e monitoramento básico.
- Exportação, correção e eliminação conforme obrigações e política de retenção aplicáveis.
- Arquivos com limites, verificação, acesso controlado e condições de publicação.
- Rascunhos protegidos em dispositivos compartilhados; remover caches privados no encerramento de sessão quando aplicável.
- Filas e estados pendentes claros; não confirmar offline uma ação que dependa de consistência imediata, como retirada infantil ou disponibilidade disputada.
- Sem ranking de fé, espiritualidade, disciplina, contribuições ou popularidade de pregadores.

**Infraestrutura:** preferir operação modular simples, evitar complexidade distribuída prematura e usar serviços existentes para vídeo, mapas/rotas, mensagens e pagamentos. Arquivos grandes e vídeo impactam custo; favorecer links e limites de armazenamento. Núcleo e configuração ministerial precisam ser separados desde o primeiro deploy. Uma instância por ministério é suficiente no início; multi-tenancy compartilhado não é requisito.

**Integrações por ordem de necessidade:** CSV/PDF e links; e-mail transacional; calendário e notificações; pagamentos e conciliação; integrações de sistemas existentes mediante disponibilidade e autorização. Não pressupor que um fornecedor exponha API.

## 13. Sistemas existentes e referência de mercado

A pesquisa inicial encontrou o **ADBELEMSP** na [Google Play](https://play.google.com/store/apps/details?hl=pt-BR&id=br.com.adbelemsp) e na [App Store](https://apps.apple.com/br/app/adbelemsp/id6618158346). As descrições anunciam localização de igrejas, carteira, transferências, cartas e grupos; a página Google aponta contato da sede. Isso não confirma adoção, qualidade, cobertura do administrativo nem API.

Antes de implementar sobreposição, levantar:

- Sistema que mantém membresia e alimenta o app.
- Unidades atendidas e tarefas que efetivamente usam.
- Responsáveis por contas, dados, contratos e lojas de aplicativos.
- Exportações, formatos e integrações disponíveis.
- Processo de migração, convivência, reversão e suporte.

**Fonte oficial por domínio:** definir, por exemplo, onde se altera o membro, a agenda, o documento e o lançamento financeiro. Se houver coexistência, documentar quais dados circulam, em que direção, com qual frequência e como conflitos são tratados. Não manter dois cadastros mestres editáveis indefinidamente.

A pesquisa comparou nove fornecedores. A tabela abaixo preserva o benchmark, sem afirmar que funções anunciadas foram testadas.


| Referência | Oferta pública relevante | O que aproveitar como referência | O que ainda exige verificação |
|---|---|---|---|
| inChurch | Rede de igrejas, segmentação de comunicação e gestão de eventos [S05–S06] | Publicar por denominação, regional e igreja; conectar administração à experiência do membro | Profundidade dos fluxos documentais e adequação exata à hierarquia local |
| Eklesia | Gestão, EBD, infantil, ministérios, app e convenções [S07–S09] | Amplitude de rotinas administrativas e ministeriais | Regras de transferência, acessos sensíveis e implantação na escala pretendida |
| Atos6 | Pessoas, discipulado, finanças, ensino, eventos e app [S10] | Integração entre operação e relacionamento com membros | Adaptação de grupos e estrutura a departamentos assembleianos |
| Prover | Ensino, aplicativo, multi-igreja e convenções [S11–S14] | Padronização com administração local e materiais por público | Limites de configurações, acessos e integrações |
| SIGE Igrejas | Secretaria, financeiro, patrimônio, sede e filiais [S15] | Operação cotidiana e relação sede–igreja | Experiência móvel, escala e fluxos específicos |
| Religio | Membresia, documentos, transferências e finanças em rede [S16] | Conectar movimentação de pessoas e administração | Cobertura do aplicativo, governança e aderência real |
| Pastorear | Posicionamento voltado a AD e relatórios de movimentação de membros [S17] | Linguagem e categorias próximas ao contexto assembleiano | Regras particulares da AD Belém e cobertura ponta a ponta |
| Planning Center | Base comum de pessoas, escalas, grupos, inscrições, check-in e Church Center [S18] | Uma pessoa participa de diferentes rotinas sem recadastro; organização de voluntários | Localização brasileira, estrutura institucional e serviços disponíveis no Brasil |
| ChurchTools | Pessoas, grupos, calendários, eventos, recursos e comunicação [S19] | Compartilhar salas/equipamentos e coordenar equipes | Documentos e processos eclesiásticos brasileiros |

**Referência assembleiana adicional:** IEADC Gestão Local anuncia agendas geral, regional e local, localização de igrejas e solicitações de cartas/mudança. Portanto, a experiência hierárquica no aplicativo já tem precedentes dentro das Assembleias de Deus. [S20]

**Conclusão competitiva:** app com a marca da igreja, gestão de várias unidades e departamentos não bastam como diferenciação. A hipótese de vantagem está na aderência operacional comprovada, implantação, continuidade dos dados e qualidade de uso.

## 14. Decisões pendentes para a próxima etapa

| Decisão | Quem deve participar | Evidência necessária |
|---|---|---|
| Relação entre administração principal, setores, Sedes Setoriais e demais igrejas | Secretaria principal e setorial | Organograma, responsabilidades e exemplos reais |
| Estrutura e autonomia dos campos | Liderança e administração dos campos | Regras de gestão, compartilhamento e contratação |
| Fluxos de documentos e transferência | Secretarias e pastoreado | Modelos, aprovações, exceções e efeitos no cadastro |
| Cadastros e dados financeiros existentes | Secretaria, tesouraria e TI responsável | Amostras autorizadas, exportação e rotina atual |
| Quem credencia pregadores | Autoridade ministerial/setorial competente | Critérios, alcance, vigência e revisão |
| Quem publica materiais para cada público | Lideranças e curadores | Política editorial e responsáveis |
| Limites de acesso e atendimento | Responsáveis institucionais e privacidade | Matriz de papéis, dados e finalidades |
| Contratante, preço e participação comercial | Patrocinador e responsáveis pelo contrato | Unidades cobertas, suporte, regras e beneficiários |
| Tecnologia do app e integração existente | Produto, engenharia e responsáveis pelo app atual | Capacidades necessárias e condições de acesso |
| Modelo de adaptação entre ministérios | Produto, engenharia e operação | Inventário de regras variáveis, pacote de configuração, isolamento de dados e critérios para extensão ou fork |
| Rotina que define o piloto | Usuários operacionais e patrocinador | Frequência, tempo gasto, retrabalho e adesão |

**Próximo passo prático:** observar uma transferência, um documento, uma escala, uma chamada/relatório de EBD e uma publicação entre igrejas; conversar com pregador e curador potencial; montar a matriz “já atende / atende parcialmente / falta” e selecionar o recorte do piloto.

## 15. Rastreabilidade da consolidação

- F01–F37: funcionalidades da pesquisa inicial, reorganizadas por módulo e acrescidas do mapeamento de interfaces e escopos.
- F38–F39: catálogo de pregadores, credenciamento, convites e agenda.
- F40: preparação privada de sermões e estudos.
- F41–F43: acervo teológico, compartilhamento de kits e guias operacionais.
- Toda prioridade, métrica-alvo e desenho de fluxo é proposta de produto, salvo quando explicitamente identificado como direção do usuário ou evidência institucional.
- O documento é consolidado e pode orientar discovery e especificação; o relatório original permanece como histórico da pesquisa.

## 16. Fontes

### Estrutura institucional — complemento pesquisado nesta consolidação

- [H01 — Diretório de setores e administração principal](https://ad.org.br/locations/).
- [H02 — Transição pastoral no Setor 05, Osasco](https://ad.org.br/transicao-pastoral-no-setor-de-osasco-sp/): relação entre setor, direção, Sede Setorial e igrejas.
- [H03 — Campanha SOS Rio Grande do Sul, maio de 2024](https://ad.org.br/participe-da-campanha-sos-rio-grande-do-sul/): distingue sedes setoriais, campos e sede ministerial; números são históricos.
- [H04 — Vila Carrão, setembro de 2022](https://ad.org.br/despedida-do-pr-narciso-e-apresentacao-do-pr-dario-jose-na-vila-carrao/): Sede Setorial com atividades e conjuntos locais.

### Pesquisa inicial de mercado e proteção de dados

A pesquisa inicial foi realizada em 1º de dezembro de 2026. As fontes comerciais são descrições dos fornecedores; a ausência de um recurso em uma página não prova sua inexistência. Não foram feitos testes de produção ou auditorias de segurança. Não se fixam, a partir dessas páginas, total de mercado, preços, participação, qualidade ou adequação completa à AD Belém.

- **S01 — [ADBELEMSP — Google Play](https://play.google.com/store/apps/details?hl=pt-BR&id=br.com.adbelemsp):** Descrição do app e contato associado à sede.
- **S02 — [ADBELEMSP — App Store](https://apps.apple.com/br/app/adbelemsp/id6618158346):** Descrição de funcionalidades e desenvolvedor.
- **S03 — [AD Belém — departamentos](https://ad.org.br/departamentos/):** Contexto institucional de departamentos.
- **S04 — [AD Belém — locais](https://ad.org.br/locations/):** Existência de setores e endereços; não representa organograma jurídico completo.
- **S05 — [inChurch — múltiplas igrejas](https://www.inchurch.com.br/multiplas-igrejas/):** Gestão e comunicação por rede, regionais e filiais.
- **S06 — [inChurch — documentação de eventos](https://portal.inchurch.com.br/pt-br/programacao-eventos):** Segmentação, inscrições, vagas, check-in e eventos recorrentes.
- **S07 — [Eklesia — gestão](https://eklesia.com.br/gestao/):** Gestão administrativa, EBD, kids, ministérios e patrimônio.
- **S08 — [Eklesia — aplicativo](https://eklesia.com.br/aplicativo/):** App, aniversários, conteúdo, escalas e participação.
- **S09 — [Eklesia — convenções](https://eklesia.com.br/convencao/):** Regiões, nomeações, estatísticas e cotas.
- **S10 — [Atos6 — plataforma](https://home.atos6.com/):** Membros, discipulado, financeiro, ensino, eventos e app.
- **S11 — [Prover — ensino](https://sistemaprover.com.br/solucoes/ensinos):** Cursos, frequência, materiais e certificados.
- **S12 — [Prover — aplicativo](https://sistemaprover.com.br/solucoes/aplicativo):** Comunicação, grupos e serviços ao membro.
- **S13 — [Prover — multi-igreja](https://sistemaprover.com.br/solucoes/multi-igreja):** Padronização e painel por filial.
- **S14 — [Prover — convenções](https://sistemaprover.com.br/solucoes/convencoes):** Gestão de organizações e contribuições.
- **S15 — [SIGE Igrejas](https://sigeigrejas.com.br/):** Secretaria, finanças, patrimônio, sede e igrejas.
- **S16 — [Religio](https://religio.digital/):** Documentos, transferências e operação financeira em rede.
- **S17 — [Pastorear — relatório de membresia](https://app.pastorear.com.br/blog/relatorio-membresia-convencao):** Posicionamento para AD e movimentações de rol; não prova exigência institucional específica da AD Belém.
- **S18 — [Planning Center — visão dos produtos](https://help.planningcenter.com/en/179938-what-is-planning-center-.html):** Integração entre base de pessoas, escalas, grupos, check-in e app Church Center.
- **S19 — [ChurchTools](https://church.tools/en/home/):** Pessoas, grupos, calendários, eventos e recursos.
- **S20 — [IEADC — Gestão Local, Google Play](https://play.google.com/store/apps/details?hl=pt&id=com.rrs.system.ieadc_curitiba):** Referência assembleiana de agendas por nível e solicitações.
- **S21 — [LGPD — texto legal](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm):** Arts. 5, 6, 11, 14 e 46 como referências para dados sensíveis, minimização e proteção.
- **S22 — [ANPD — Enunciado nº 1/2023](https://bibliotecadigital.mj.gov.br/bitstream/1/10215/2/Enunciado_ANPD_2023_1.html):** Bases legais e prevalência do melhor interesse de crianças e adolescentes.

