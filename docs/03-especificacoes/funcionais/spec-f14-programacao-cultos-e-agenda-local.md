# SPEC-F14 — Programação de cultos e agenda da Igreja local

> **Camada:** especificação funcional  
> **Status:** rascunho  
> **Módulo/funcionalidades:** M05 — F14; integrações com F18, M03/F09-F10 e M12/F38-F39  
> **Responsável:** a definir  
> **Última atualização:** 2026-12-05  
> **Origem:** `docs/02-produto/concepcao-funcional-consolidada.md` (F14), `docs/01-ideacao-e-pesquisa/operacao-ad-belem/cultos-e-praticas.md` — especialmente “Programação local definida pela Igreja”, `docs/01-ideacao-e-pesquisa/perfil-institucional-ad-belem.md` §8, `docs/05-implantacao/auditoria-fluxos-igreja-local-2026-12-05.md` e regras de domínio informadas pelo produto em 2026-12-05

## 1. Objetivo da fatia

Permitir que cada Igreja local defina, publique e mantenha sua programação pastoral sem que o sistema imponha uma grade, um tipo de culto ou uma regra de recorrência. O produto pode oferecer **presets** baseados em práticas comuns — cultos aos domingos, culto de ensino, cultos de oração, cultos de departamentos, campanhas e propósitos — mas esses presets são apenas pontos de partida.

A regra central é: **a Igreja define tudo**. Tipo, nome, dia, horário, quantidade de cultos, recorrência, responsável, pregador, duração, visibilidade e existência de cada programação são parametrizáveis. Um preset aplicado vira configuração local independente; alterações futuras no preset nunca sobrescrevem a programação da Igreja.

## 2. Usuários e permissões

| Papel | Pode ver | Pode fazer | Escopo/limite |
|---|---|---|---|
| Pastor/dirigente local | Toda a programação da Igreja, inclusive rascunhos e séries em preparação | Definir grade, tipos locais, presets locais, ocorrências, séries, responsáveis, publicação, cancelamento e remanejamento; delegar organização a departamentos | Somente a própria Igreja; autoridade final sobre a programação local |
| Secretaria local | Toda a programação da Igreja | Registrar e manter programações conforme decisão pastoral ou delegação configurada; publicar/cancelar se receber essa permissão operacional | Deve distinguir `registrado por` de `decidido por`; não se torna autoridade da programação por omissão |
| Líder de departamento/coletivo | Agenda publicada da Igreja e todos os detalhes das programações delegadas ao seu departamento/coletivo | Organizar os cultos delegados: tema, pregador, escala, observações operacionais e preparação; propor alterações; publicar apenas quando a Igreja configurar publicação delegada | Não altera a grade geral nem programações de outros departamentos |
| Membro escalado | Programações publicadas visíveis ao seu público e suas escalas | Confirmar ou recusar participação conforme SPEC-F10 | Não edita programação |
| Membro/congregado | Programações publicadas visíveis ao seu público | Acompanhar agenda e avisos | Somente leitura |
| Visitante/público externo | Somente programações marcadas como públicas | Consultar informações básicas | Não vê notas internas, negociação de convites nem dados operacionais |
| Coordenação da Sede Setorial | Agenda publicada no escopo autorizado | Publicar programações setoriais e datas de congressos no próprio escopo, refletidas na agenda local | Não redefine a grade nem os cultos da Igreja local |

Quem **não** pode acessar: usuários autenticados sem vínculo ou escopo na Igreja não veem programações internas; líderes não veem rascunhos de outros departamentos; visitantes não veem programações restritas.

## 3. Escopo

### Dentro do escopo

- Catálogo configurável de tipos de programação: culto de celebração/família, culto de ensino, oração, Ceia, culto departamental, evangelístico, congresso e nomes locais adicionais. O rótulo não substitui os campos próprios de responsável e público.
- Catálogo configurável de naturezas/nomes de séries temáticas, como campanha e propósito.
- Presets ministeriais de grade e de séries, sempre opcionais e editáveis; presets locais reutilizáveis são evolução, não requisito do primeiro recorte.
- Grade recorrente da Igreja, com vigência, múltiplos horários no mesmo dia e múltiplos cultos na mesma semana.
- Ocorrências concretas de cultos e demais programações, inclusive ocorrências avulsas.
- Regras de recorrência semanais, mensais e diárias, com duração finita ou indefinida.
- Exceções: cancelar, remanejar ou alterar uma única ocorrência sem quebrar a grade ou a série de origem.
- Séries temáticas de cultos, usadas para campanhas e propósitos, com um ou mais pregadores e encerramento definido ou indefinido.
- Responsabilidade de organização por pastor, secretaria, departamento ou coletivo.
- Registro de tema, pregador(es), dirigente, departamento organizador, local, público e observações operacionais.
- Publicação, cancelamento e remanejamento com propagação para agenda e avisos.
- Representação de congressos na agenda como eventos de um ou mais dias/sessões, inclusive quando a data vem da Sede Setorial.

### Fora do escopo

- Fluxo completo de credenciamento, catálogo público e negociação de pregadores (F38/F39); esta fatia guarda o resultado visível da escala/convite e integra o status quando disponível.
- Inscrições, pagamentos, check-in, vagas e gestão de participantes de congressos/eventos (F16); organização detalhada de congressos de grupos — tema, pregador, fundos, comissão e cronograma — fica para spec própria de M03.
- Discovery regional e agenda pública multi-Igrejas (F15).
- Reserva de salas, equipamentos e conflitos físicos de recursos (M10).
- Roteiro litúrgico detalhado do culto — ordem de louvores, orações, avisos e ministração — além de observações/resumo operacional no MVP.
- Qualquer validação doutrinária ou eclesiástica obrigatória embutida no núcleo.

### Núcleo x adaptação ministerial

- **Núcleo reutilizável:** tipos configuráveis, presets opcionais, grade, recorrência, exceções, séries temáticas, responsabilidade departamental, publicação por escopo e auditoria.
- **Configuração da instância AD Belém:** presets iniciais inspirados em práticas comuns da AD Belém, nomes usuais dos cultos, papéis que podem publicar e prazos internos de preparação.
- **Variação por Igreja:** grade, dias, horários, quantidade de cultos, nomenclatura, existência de culto de ensino/oração/Ceia, departamentos responsáveis, uso de campanhas/propósitos e necessidade de aprovação pastoral para publicação.
- **Nada hard-coded:** se o piloto nascer com presets da AD Belém, eles devem existir como dados de configuração/semente — nunca como regra de código. A ausência de culto dominical ou de culto de ensino não pode impedir a operação, mesmo que a interface possa avisar quando um preset esperado não foi adotado.

### Recorte de implementação

Esta spec descreve o comportamento-alvo da programação local. A implementação pode ser fatiada — por exemplo, começar com menos presets ou com uma superfície simples de configuração — desde que nenhuma fatia crie um modelo que impeça os invariantes centrais: grade independente de preset, ocorrências com exceções, séries temáticas, responsabilidade departamental, separação entre tipo/responsável/público e configuração local sem regra de código.

Simplificações temporárias precisam ser explícitas, reversíveis e registradas na spec técnica. Não é aceitável reduzir o domínio a “evento com recorrência simples” como modelo definitivo; isso reproduziria justamente a perda de informação que esta spec corrige.

## 4. Conceitos e dados

### 4.0 Ceia na configuração AD Belém

Correção de domínio informada pelo usuário em 05/12/2026: na AD Belém, a Ceia do Senhor é um rito recorrente da Igreja local, em geral mensal e celebrado num domingo definido pelo pastor/dirigente local. O preset pode sugerir uma posição recorrente — por exemplo, primeiro domingo de manhã — mas a Igreja precisa poder escolher outro domingo, outro dia/horário, remanejar uma ocorrência ou não adotar o preset. Essa regra é configuração da instância e da Igreja, nunca invariante do núcleo. [Fonte de domínio](../../01-ideacao-e-pesquisa/operacao-ad-belem/cultos-e-praticas.md#ceia-como-recorrência-local)

| Conceito/dado | Descrição | Sensível? | Fonte oficial |
|---|---|---:|---|
| Tipo de programação | Classificação configurável usada para filtros, presets e apresentação. O nome exibido é local; quando houver consolidação ministerial, o tipo local pode ser associado a uma categoria genérica sem perder seu nome nem adquirir regras implícitas | Não | Configuração ministerial/local |
| Preset de programação | Modelo opcional contendo um ou mais itens sugeridos de grade ou uma estrutura sugerida de série. Serve para acelerar a configuração inicial | Não | Configuração ministerial/local |
| Grade de programação | Conjunto de itens recorrentes que expressa o ritmo normal da Igreja em determinado período | Não | Igreja local |
| Item de grade | Um elemento recorrente: tipo, horário, recorrência, vigência, responsável, local e visibilidade. Domingo de manhã e domingo à noite são itens separados | Não | Igreja local |
| Regra de recorrência | Frequência parametrizável do item ou da série | Não | Igreja local |
| Ocorrência/evento | Programação concreta com data, horário, local, tipo, responsável, tema, pregador(es), escala, público/audiência, visibilidade e status | Parcialmente, conforme observações e contatos | Agenda oficial |
| Sessão de programação | Parte de uma programação de vários dias/horários — como um congresso — com data, horário e local próprios, mantendo vínculo com o evento principal | Não | Agenda oficial |
| Série de programação | Agrupamento temático de ocorrências; pode ter fim definido ou permanecer aberta até encerramento manual | Não | Igreja local |
| Natureza da série | Classificação configurável da série — campanha, propósito ou nome local equivalente — sem regra operacional implícita | Não | Configuração ministerial/local |
| Participação central | Pregador(es), dirigente e outras funções de destaque vinculadas à ocorrência, com status operacional de preenchimento/confirmação quando houver integração com convites/escalas | Dados pessoais quando externo | Registro local/F10/F39 |
| Responsabilidade de organização | Indica quem organiza a programação: pastor, secretaria, coletivo, liderança de âmbito departamental ou equipe nomeada. Quando departamental, deve referenciar estrutura real da unidade — não apenas texto livre | Não | Igreja local |
| Origem da ocorrência | Indica se a ocorrência nasceu manualmente, de item de grade, de série ou de publicação setorial; essencial para exceções e propagação | Não | Agenda oficial |
| Política de publicação | Define se ocorrências geradas nascem em preparação ou publicadas, com qual visibilidade e quem pode publicar | Não | Configuração da Igreja |
| Exceção/remanejamento | Alteração de uma ocorrência específica originada por grade ou série, preservando a ligação com a origem e o histórico | Não | Agenda oficial |

Observação de vocabulário: nesta spec, **campanha** significa série temática de cultos/programações. Campanhas financeiras, sociais ou de conscientização pertencem a outros módulos e não compartilham esse modelo automaticamente.

### 4.1 Eixos independentes

Tipo, responsabilidade, público e origem são eixos independentes e não podem ser inferidos uns dos outros:

- **tipo/rótulo:** culto de ensino, oração, Ceia, evangelístico ou nome local;
- **responsabilidade:** pastor, secretaria, departamento, coletivo ou equipe nomeada;
- **público/audiência:** toda a Igreja, um departamento, participantes específicos ou público externo;
- **origem:** lançamento manual, item de grade, série ou programação setorial.

Um culto organizado pelos jovens pode ser aberto a toda a Igreja; um culto de oração pode ser local ou setorial; uma campanha é uma série, não apenas o rótulo de uma noite. Nenhuma automação deve deduzir responsável, público ou permissão apenas do nome do tipo.

### 4.2 Princípio de parametrização

1. Nenhum preset é obrigatório.
2. Nenhum tipo de culto é obrigatório.
3. Nenhuma quantidade mínima ou máxima de cultos é imposta.
4. Nenhum dia da semana é privilegiado pela regra de negócio.
5. Toda validação restritiva precisa ser uma configuração explícita da Igreja.
6. Aplicar um preset copia dados para a configuração local; não cria vínculo de sincronização.
7. Alterar um preset ministerial depois nunca altera retroativamente grades, séries ou ocorrências locais.
8. A classificação interna serve para organização e filtros; regras operacionais devem ser explícitas, nunca deduzidas do nome do tipo.

### 4.3 Recorrências suportadas

O comportamento funcional deve suportar, no mínimo:

- **avulsa/manual:** uma ocorrência ou conjunto montado manualmente;
- **semanal:** um ou mais dias da semana; se os horários variarem por dia, cada faixa pode ser representada como item separado;
- **mensal por dia do mês:** ex.: todo dia 10;
- **mensal por posição da semana:** ex.: primeiro domingo, segundo sábado;
- **diária:** uma ocorrência por dia dentro da vigência configurada;
- **vigência finita ou indefinida:** toda recorrência pode ter data final ou permanecer aberta até suspensão/encerramento manual.

Outros padrões podem ser representados manualmente no MVP. A implementação técnica pode materializar ocorrências ou expandir a recorrência virtualmente; o requisito funcional é que o usuário veja e edite ocorrências futuras, com exceções preservadas.

### 4.4 Presets iniciais de referência

Os presets abaixo são exemplos de configuração inicial, não regras:

| Preset | Composição sugerida | Natureza |
|---|---|---|
| Grade dominical básica | Um culto dominical à noite e, opcionalmente, uma programação dominical de manhã | Ambos editáveis/removíveis |
| Ceia/matinal | Ocorrência mensal por posição da semana, como primeiro domingo de manhã | Dia, horário e frequência configuráveis |
| Culto de ensino | Um culto semanal em dia útil à noite | Pode ficar em qualquer dia; pode ser renomeado |
| Culto de oração | Um culto semanal à noite ou pela manhã | Pode haver mais de um |
| Culto departamental | Um horário recorrente delegado a um departamento/coletivo | O responsável organiza pregador e demais participações |
| Oração matinal | Sábado de manhã, terça de manhã ou recorrência diária | Frequência e vigência configuráveis |
| Campanha temática | Série com tema, um ou mais pregadores e ocorrências concentradas ou distribuídas | Pode ter quantidade de dias definida ou permanecer aberta |
| Propósito sequencial | Série curta, como cinco dias de gratidão ou doze dias no início do ano | Quantidade nunca é fixada pelo produto |
| Congresso local/setorial | Programação de um a quatro dias, em geral incluindo quinta/sexta e final de semana, potencialmente com várias sessões | Duração e dias são configuráveis; organização detalhada fica fora desta fatia |

Um preset pode ser composto por vários itens e oferecido como “grade semanal inicial”. Antes de aplicar, a Igreja revisa, altera e remove qualquer item. No primeiro recorte, os presets podem nascer apenas no catálogo ministerial; a criação de presets locais reutilizáveis é evolução. A Igreja sempre pode montar ou ajustar manualmente a própria grade.

### 4.5 Ciclo de vida funcional

Os rótulos exatos podem ser adaptados à linguagem do produto, mas o comportamento precisa distinguir:

- **Item de grade:** `rascunho` → `ativo`; `ativo` → `suspenso` ou `encerrado`; `suspenso` → `ativo` ou `encerrado`. Encerramento e suspensão não apagam histórico.
- **Ocorrência:** `rascunho/em preparação` → `publicada` → `realizada`; ocorrência futura pode virar `cancelada`; remanejamento marca a original como `remanejada` e mantém referência à ocorrência substituta. `Realizada` é consolidação histórica, não autorização para reescrever o passado.
- **Série:** `em preparação` → `ativa` → `encerrada`; série em preparação ou ativa pode ser `cancelada`. Encerrar uma série não apaga ocorrências passadas; o tratamento de ocorrências futuras é escolha explícita do usuário.

## 5. Fluxos principais

### 5.1 Configurar tipos, naturezas e políticas locais

1. O pastor/dirigente ou usuário autorizado abre a configuração de programação da Igreja.
2. Revisa os tipos de programação e naturezas de série disponibilizados pelo ministério.
3. Ativa, desativa, reordena ou ajusta nomes de exibição conforme o vocabulário local; cria tipos locais e, quando necessário para consolidação, associa cada um a uma categoria ministerial genérica.
4. Define políticas operacionais: se ocorrências geradas nascem em preparação ou publicadas, quem pode publicar, se departamentos podem publicar e se pregador é obrigatório antes da publicação.
5. Ao salvar, as mudanças passam a valer para novos cadastros e novas ocorrências; o histórico não é reescrito.
6. Ao desativar um tipo em uso, ele deixa de aparecer para novos cadastros, mas permanece no histórico e nas ocorrências já existentes até decisão explícita da Igreja.

Resultado esperado: vocabulário, governança e comportamento refletem a Igreja sem transformar costumes em regra de código.

### 5.2 Configurar a grade a partir de presets ou do zero

1. O pastor/dirigente ou usuário autorizado abre a configuração de programação da Igreja.
2. Escolhe iniciar em branco ou visualizar presets disponíveis.
3. Ao escolher presets, vê uma prévia dos itens: tipo, dia, horário, recorrência, responsável e visibilidade.
4. Edita, remove ou adiciona itens antes de confirmar.
5. O sistema cria os itens como configuração local independente.
6. A agenda passa a exibir as próximas ocorrências conforme publicação/visibilidade configurada.

Resultado esperado: a Igreja tem uma grade própria, não uma grade imposta pelo sistema.

### 5.3 Manter um item recorrente da grade

1. O usuário autorizado cria ou edita um item de grade.
2. Informa tipo, título exibido, recorrência, horário, duração, local, responsável e visibilidade.
3. Define início de vigência e, opcionalmente, fim.
4. Visualiza uma prévia das próximas ocorrências.
5. Ao salvar, escolhe como tratar ocorrências futuras já existentes: atualizar somente as não personalizadas, manter as já criadas sem alteração ou revisar individualmente as personalizadas. Não há sobrescrita em lote de personalizações sem confirmação explícita.
6. O sistema preserva ocorrências passadas e personalizações feitas em ocorrências específicas.

Resultado esperado: a grade evolui sem reescrever histórico nem destruir ajustes pontuais.

### 5.4 Alterar, cancelar ou remanejar uma ocorrência

1. O usuário autorizado abre uma ocorrência futura.
2. Pode alterar tema, pregador, responsável, local, observações, horário ou visibilidade.
3. Alterações pontuais marcam a ocorrência como exceção da grade/série, sem alterar as demais.
4. Para cancelar, o sistema registra status, data, autor e motivo opcional.
5. Para remanejar, cria ou vincula a ocorrência substituta e mantém referência entre original e substituta.
6. A agenda e os avisos passam a refletir o estado atual; notificações seguem as regras de F18.

Resultado esperado: uma exceção não quebra a recorrência e a mudança é comunicada sem retrabalho.

### 5.5 Criar uma campanha ou propósito

1. O usuário autorizado cria uma série de programação.
2. Escolhe a natureza configurada — campanha, propósito ou nome local equivalente — e informa o título exibido.
3. Informa tema, responsável, data de início e, se houver, data de encerramento.
4. Cria as ocorrências manualmente ou por recorrência diária/semanal/mensal.
5. Vincula um ou mais pregadores por ocorrência ou deixa o preenchimento para depois.
6. Publica a série completa ou publica ocorrências progressivamente.
7. Se a série for indefinida, encerra manualmente quando a Igreja decidir; o encerramento não apaga o histórico.

Resultado esperado: campanhas e propósitos deixam de ser eventos soltos sem relação entre si.

### 5.6 Organizar culto delegado a departamento

1. O pastor/dirigente associa um item de grade, série ou ocorrência a um departamento/coletivo responsável.
2. O líder responsável passa a ver a programação em sua área.
3. O líder informa tema, pregador, dirigente, escala e observações operacionais.
4. Se houver integração com convites, o status do convite aparece sem expor negociação interna ao público.
5. Conforme configuração local, o líder publica diretamente ou marca como pronto para publicação pela autoridade autorizada.
6. A autoridade local pode revisar, ajustar, publicar, cancelar ou reatribuir a organização.

Resultado esperado: o departamento organiza o culto de fato, sem assumir controle indevido da grade geral.

### 5.7 Refletir congressos na agenda local

1. Quando a Sede Setorial define a data de um congresso, a programação é registrada/publicada no escopo adequado e aparece na agenda da Igreja participante.
2. A Igreja visualiza o congresso como uma programação de um ou mais dias. Quando houver sessões informadas, cada sessão pode ter data, horário e local próprios; quando só houver o período, a agenda exibe o evento multi-dia como bloco.
3. Dados locais de organização — responsáveis, preparação, levantamento de fundos e inscrições — são tratados pelos fluxos próprios de grupos/congressos.
4. A agenda local não duplica o evento manualmente nem perde o vínculo com a origem setorial.

Resultado esperado: a agenda local mostra o congresso correto sem transformar a Igreja em dona da data definida pela Sede Setorial.

## 6. Fluxos alternativos e exceções

| Cenário | Comportamento esperado |
|---|---|
| Igreja não usa preset | Permite iniciar com grade vazia e criar itens manualmente |
| Ausência de culto dominical ou de ensino | Não bloqueia; no máximo sinaliza uma vez no assistente de configuração quando divergir de um preset escolhido, permitindo confirmar que a ausência é intencional |
| Dois cultos no mesmo dia | Permitido sem aviso obrigatório |
| Dois eventos com horário sobreposto | Permitido; exibe aviso de possível conflito apenas quando compartilharem local, equipe ou público relevante |
| Vigília ou evento que passa da meia-noite | Trata início e fim com data/hora completos; não assume que tudo termina no mesmo dia |
| Item de grade suspenso temporariamente | Não gera/publica novas ocorrências no período e preserva histórico; ocorrências já publicadas são tratadas individualmente ou em lote, com escolha do usuário |
| Ocorrência personalizada antes de mudança na grade | Personalização é preservada e destacada como exceção |
| Série sem data de encerramento | Permanece ativa até encerramento manual; o sistema não inventa fim |
| Pregador ainda não definido | Ocorrência pode ser publicada com indicação de “a definir”, se a Igreja permitir; liderança vê pendência operacional |
| Pregador externo sem conta no sistema | Permite registrar nome de exibição e contato operacional sem exigir cadastro completo no MVP |
| Líder de departamento perde a função | Responsabilidade volta ao pastor/secretaria para reatribuição; pendências ficam visíveis |
| Congresso definido pela Sede Setorial muda de data | Atualização propaga pela origem; a agenda local reflete a mudança sem cópia manual |
| Cancelamento de série inteira | Usuário escolhe cancelar apenas futuras, todas as não realizadas ou ocorrências selecionadas; histórico permanece |
| Tipo/natureza desativado em uso | Permanece no histórico e nas ocorrências existentes; deixa de aparecer para novos cadastros, sem apagar ou renomear retroativamente o passado |
| Tipo desativado localmente em programação recebida de outro escopo | A programação setorial/ministerial continua visível conforme sua audiência; a desativação local restringe novos cadastros locais, nunca filtra ou altera o evento de origem |
| Dados incompletos | Salva como rascunho quando faltarem campos exigidos para publicação; publicação exige mínimo definido |
| Usuário sem permissão | Não exibe ação; tentativa direta é negada e auditada |
| Operação revertida ou erro de gravação | Não deixa ocorrência parcialmente publicada; informa falha e mantém estado anterior consistente |

## 7. Estados da interface

A experiência deve existir em pelo menos quatro superfícies funcionais:

1. **Configuração da grade:** lista itens recorrentes, vigência, responsáveis e presets disponíveis.
2. **Agenda:** mostra ocorrências por dia/semana/mês, com tipo, horário, local, responsável e status.
3. **Detalhe da ocorrência:** mostra origem, exceções, tema, pregadores, escala, visibilidade e histórico.
4. **Detalhe da série:** mostra tema, período, pregadores, ocorrências publicadas/pendentes e encerramento.

Estados exigidos:

- carregando;
- vazio com orientação para começar do zero ou usar preset;
- preenchido;
- erro de validação inline;
- sucesso após salvar/publicar/cancelar;
- somente leitura para quem não edita;
- permissão insuficiente sem expor conteúdo restrito;
- rascunho/em preparação;
- publicado;
- cancelado/remanejado com referência à substituta;
- realizado/encerrado como informação histórica;
- offline/indisponível, conforme estratégia da plataforma.

## 8. Regras de validação

| Campo/ação | Regra | Mensagem/comportamento |
|---|---|---|
| Tipo de programação | Deve existir e estar ativo na configuração ministerial/local | Impede salvar e orienta escolher/cadastrar tipo |
| Natureza da série | Quando houver série, deve existir e estar ativa na configuração ministerial/local | Impede salvar série sem classificação válida |
| Título | Obrigatório para publicação; pode nascer preenchido pelo tipo/série e ser editado | Informar título antes de publicar |
| Data/hora de início | Obrigatória para ocorrência publicada | Impede publicação sem início |
| Data/hora de fim | Quando informada, deve ser posterior ao início; pode atravessar a meia-noite | Impede salvar período inválido |
| Recorrência semanal | Exige pelo menos um dia da semana | Impede salvar recorrência vazia |
| Recorrência mensal por posição | Exige posição e dia da semana válidos | Impede combinação incompleta |
| Fim de vigência/recorrência | Quando informado, deve ser posterior ao início | Impede período inválido |
| Recorrência sem fim | Permitida | Não exigir data final |
| Quantidade de ocorrências | Não há limite rígido por dia ou semana | Nunca bloquear por já existir culto no dia |
| Tema da série | Obrigatório quando a natureza local da série exigir tema; presets de campanha/propósito nascem com essa exigência | Impede publicar série temática sem tema |
| Pregador | Pode ser vazio, um ou vários; cada participação pode referenciar pessoa cadastrada ou nome externo de exibição | Não bloquear publicação salvo configuração local explícita |
| Departamento/coletivo responsável | Deve pertencer à mesma Igreja e estar ativo; quando a delegação for por âmbito departamental, deve existir estrutura/liderança válida para recebê-la | Impede delegação inválida |
| Data/horário/local de programação delegada | Líder departamental pode propor alteração, mas não aplicar diretamente salvo delegação específica configurada; a decisão permanece com quem tem autoridade operacional sobre a programação | Preserva a autoridade da Igreja sobre cultos e horários |
| Cancelamento | Exige confirmação; motivo recomendado, mas não obrigatório salvo configuração local | Registra auditoria e notifica conforme escopo |
| Exclusão | Rascunhos podem ser descartados; ocorrências publicadas/realizadas não são excluídas, apenas canceladas/encerradas | Preserva histórico |
| Edição de realizado/cancelado | Não altera dados operacionais essenciais; correções excepcionais ficam auditadas | Evita reescrita de histórico |
| Publicação delegada | Líder só publica se a Igreja habilitar essa delegação para o departamento/tipo | Caso contrário, envia/mantém como pronto para publicação |

## 9. Notificações, auditoria e privacidade

Notificações geradas:

- ocorrência publicada, conforme audiência e regras de F18;
- alteração relevante de data, horário ou local;
- cancelamento/remanejamento;
- delegação de organização a departamento/coletivo;
- pendência operacional relevante para liderança, como pregador a definir;
- convite/escala de pregador ou participantes, quando integrado a F10/F39.

Eventos auditados:

- criação, alteração, ativação/desativação de tipos, naturezas e políticas locais de programação;
- criação, edição, suspensão e encerramento de item de grade;
- aplicação de preset, com identificação do preset e das alterações feitas antes da aplicação;
- criação, publicação, alteração, cancelamento e remanejamento de ocorrência;
- criação, publicação, alteração e encerramento de série;
- delegação ou alteração de departamento/coletivo responsável;
- definição, alteração ou remoção de pregador;
- acesso negado a ação restrita.

Regras de privacidade:

- visitantes e membros sem escopo não veem notas internas, negociações de convite, contatos operacionais nem rascunhos;
- dados pessoais de pregadores externos devem ser mínimos e não podem aparecer em logs/notificações além do necessário;
- a distinção entre `decidido por` e `registrado por` deve ser preservada em auditoria;
- cancelamento e remanejamento não apagam o histórico da programação original.

## 10. Métricas

| Métrica | Como medir | Por quê |
|---|---|---|
| Cobertura de dados operacionais | Percentual de ocorrências futuras com tipo, horário, local e responsável preenchidos | Avaliar se a agenda é confiável |
| Preenchimento de pregador | Percentual de cultos com pregador definido até X dias antes, com X configurável | Medir preparação sem julgar conteúdo espiritual |
| Exceções de grade | Proporção de ocorrências alteradas/canceladas em relação às previstas | Entender volatilidade e melhorar UX de recorrência |
| Uso de presets | Quantidade de presets aplicados, editados ou descartados | Verificar se presets ajudam sem impor padrão |
| Programações delegadas | Percentual de cultos departamentais com dados completos pelo líder responsável | Avaliar delegação operacional |
| Antecedência de cancelamento | Tempo entre cancelamento e início previsto | Avaliar impacto na comunicação com a Igreja |
| Séries encerradas corretamente | Séries com fim definido/encerramento manual vs. séries abandonadas | Identificar problemas de modelagem ou uso |

## 11. Critérios de aceite

- [ ] Uma Igreja consegue ativar, desativar e ajustar nomes de tipos de programação, além de definir políticas locais de publicação, sem reescrever o histórico.
- [ ] Uma Igreja consegue configurar dois cultos no domingo, incluindo uma programação mensal de Ceia de manhã e um culto dominical à noite, sem que nenhum dos dois seja obrigatório.
- [ ] Uma Igreja consegue configurar culto de ensino em qualquer dia útil e alterar depois para outro dia sem perder o histórico.
- [ ] Uma Igreja consegue configurar dois ou três cultos em dias úteis, em combinações diferentes como quarta/sexta, terça/quinta ou incluindo segunda.
- [ ] Uma Igreja consegue configurar oração matinal semanal ou diária, com fim definido ou indefinido.
- [ ] Ao aplicar um preset, a Igreja pode editar/remover itens antes de confirmar; depois da aplicação, alterações no preset não alteram a grade local.
- [ ] Uma ocorrência individual pode ser cancelada ou remanejada sem afetar as demais ocorrências da grade ou série.
- [ ] É possível criar uma série de cinco dias sequenciais, uma série de doze dias e uma série sem data final, todas com tema e com o mesmo pregador em várias ocorrências ou pregadores diferentes por ocorrência.
- [ ] Uma série pode ser publicada integralmente ou ter ocorrências publicadas progressivamente.
- [ ] Um culto delegado a um departamento pode ter pregador, tema e escala organizados pelo líder desse departamento, sem permitir edição da grade geral.
- [ ] Um culto organizado por um departamento pode ter audiência de toda a Igreja, enquanto outro pode ter audiência restrita, sem que o tipo/rótulo determine responsável ou público automaticamente.
- [ ] Quando a Igreja não habilita publicação delegada, o líder consegue deixar o culto pronto, mas não publicar.
- [ ] Quando a Igreja habilita publicação delegada, o líder consegue publicar apenas a programação delegada ao seu departamento.
- [ ] Sem delegação específica, o líder departamental consegue propor — mas não aplicar — mudança de data, horário ou local de uma programação delegada.
- [ ] Ocorrências geradas por grade ou série respeitam a política local de nascerem em preparação ou publicadas.
- [ ] Ao alterar um item de grade, ocorrências futuras personalizadas não são sobrescritas em lote sem confirmação explícita.
- [ ] O sistema permite múltiplas programações no mesmo dia e não bloqueia sobreposição de horários; conflitos relevantes aparecem como aviso.
- [ ] Uma vigília que começa à noite e termina depois da meia-noite é representada corretamente.
- [ ] Congressos de um a quatro dias — e durações fora dessa faixa quando a Igreja/ministério assim configurar — aparecem como programação multi-dia/multi-sessão, sem depender de cópia manual.
- [ ] A alteração de uma data de congresso definida pela Sede Setorial reflete na agenda local sem duplicar o evento.
- [ ] Visitantes veem somente programações públicas e nunca veem notas internas, rascunhos ou negociação de convites.
- [ ] A auditoria distingue quem decidiu a programação de quem registrou a decisão.
- [ ] Um pregador externo pode ser registrado por nome de exibição sem exigir conta no sistema no MVP.
- [ ] Nenhuma regra de código impede a Igreja de remover culto dominical, culto de ensino, oração, Ceia, campanha ou qualquer preset.

## 12. Dependências

- Specs relacionadas: SPEC-F09, futura SPEC-F10, SPEC-F11 quando a programação de EBD conviver na mesma agenda, futura spec de organização de congressos, F16/inscrições, F18/avisos e F38/F39/pregadores.
- Estrutura organizacional e escopos de unidades/grupos: F01 (spec a criar), SPEC-F03 e SPEC-F09.
- Autorização e capabilities conforme SPEC-F02.
- A persistência atual de `evento` é apenas ponto de partida: a implementação precisará de spec técnica/migração para grade, recorrência rica, série, sessões e exceções, preservando o princípio de publicar uma única vez e referenciar por escopo.
- Decisão técnica pendente sobre expansão virtual x materialização de recorrências; a escolha não pode alterar o comportamento funcional desta spec.
- Dados necessários: tipos e presets iniciais validados com representantes da AD Belém.

## 13. Perguntas abertas

| Pergunta | Quem responde | Bloqueia implementação? |
|---|---|---:|
| Há diferença operacional real entre “campanha” e “propósito”, além do nome local e da duração esperada? | Pastores/secretarias da AD Belém | Não — podem nascer como tipos/nomes configuráveis da mesma entidade de série |
| Quais presets iniciais devem aparecer no primeiro piloto e com quais valores padrão? | Produto + pastores/secretarias | Sim, para onboarding piloto; não bloqueia modelagem |
| A publicação de cultos departamentais deve exigir publicação pastoral/secretaria por padrão ou nascer delegada? | Pastor/dirigente de cada Igreja piloto | Não — deve ser configuração; precisa de default para piloto |
| Ocorrências geradas pela grade devem nascer publicadas ou em preparação, e com quanta antecedência devem aparecer para organização? | Produto + secretarias/pastores | Sim, para default do piloto; a política final continua configurável |
| Pregadores convidados para cultos locais precisam passar pelo catálogo/credenciamento completo já no MVP ou basta registro operacional simples? | Produto + administração | Sim, para delimitar integração F39 no MVP |
| A Igreja quer roteiro litúrgico estruturado dentro do sistema ou apenas escala, tema, pregador e observações? | Pastores/líderes | Não bloqueia o MVP desta fatia |
| Como datas setoriais de congressos serão oficialmente transmitidas ao sistema e com que nível de bloqueio na agenda local? | Sede Setorial + produto | Sim, antes da spec de congressos |
| Há situações em que uma mudança de grade deva alterar automaticamente ocorrências futuras já personalizadas? | Secretarias/pastores | Não — o default é preservar personalização e perguntar ao usuário |
