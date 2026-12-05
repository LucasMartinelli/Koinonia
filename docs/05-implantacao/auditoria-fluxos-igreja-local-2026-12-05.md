# Auditoria dos fluxos do nível Igreja local — backoffice

**Data:** 2026-12-05 · **Escopo:** fluxos do nível mais baixo da hierarquia (Igreja local) nos perfis secretaria, tesouraria e liderança, no protótipo mockado `projects/admin`, cruzados com [SPEC-F02](../03-especificacoes/funcionais/spec-f02-papeis-e-acessos.md), [concepção funcional consolidada](../02-produto/concepcao-funcional-consolidada.md), backend real (`projects/backend`) e fixtures do mock. **Método:** validação em browser (Playwright) do protótipo em `localhost:4200` com os perfis `secretaria:igreja`, `tesouraria:igreja` e `lider:igreja` no escopo da Igreja Esperança, exercitando navegação, acesso direto a rotas, cadastro de pessoas, pré-habilitação, concessão/revogação, solicitações, documentos, lançamentos, prestação de contas e relatórios; cada achado foi confirmado no código-fonte correspondente antes do registro.

## Veredito

A base conceitual do nível local está correta: escopo sempre visível, isolamento entre igrejas funcionando, pré-habilitação por CPF madura, homologação financeira fora do nível local e líder sem acesso administrativo. O problema central é a **divergência entre três fontes que deveriam ser uma só**: a matriz institucional da SPEC-F02, os presets estáticos de capability do mock e a autorização real do backend. O maior risco não é visual — é o protótipo ensinar regras erradas de delegação (revogação ampla demais, fixtures impossíveis) e consolidar fluxos que o backend recusará. Em funcionalidade, os maiores gaps são: prestação de contas sem devolução estruturada, relatórios sem emissão formal, documentos totalmente bloqueados no nível local (contradiz F06) e cadastro de pessoas do mock incompatível com o domínio real.

> **Princípio confirmado pelo usuário (2026-12-05):** toda igreja, de qualquer nível, é antes de tudo uma igreja local — todos os fluxos auditados aqui (grupos, EBD, liderança, pastor, secretaria, tesouraria) **se repetem nas sedes**. O que muda na Sede Setorial é a camada acrescentada de administração das igrejas do setor; na Sede do Ministério, a das setoriais. Este documento, portanto, não descreve um caso particular: descreve a base operacional de **toda** unidade da hierarquia. Registrado também na concepção consolidada (§2.2).

## O que está alinhado (preservar)

- **Escopo explícito e isolamento.** Todas as telas mostram "Igreja Esperança · Somente esta igreja"; a listagem de pessoas da secretaria local exibe apenas registros da própria igreja (nenhum registro de outra igreja do setor apareceu); acesso direto por URL a rotas fora da capability cai em "sem acesso" (secretaria → relatórios; tesouraria e líder → pessoas).
- **Pré-habilitação por CPF.** Validado ponta a ponta: CPF novo → dados mínimos → confirmação presencial → step-up → emissão de código; CPF de pessoa vinculada a outra igreja → bloqueio sem exposição da ficha; conta já ativa e reemissão tratados como estados distintos. O backend real reforça: autorização hierárquica e conflito exigindo revisão autorizada quando o CPF pertence a cadastro fora do vínculo.
- **Matriz de concessão na UI.** Secretaria local só vê "Líder" como papel concedível — correto conforme SPEC-F02 §9.
- **Homologação financeira no nível certo.** Tesoureiro local vê Homologar/Devolver desabilitados, com copy explicando que a homologação é da tesouraria superior; backend garante que a unidade nunca aprova a própria prestação e exige MFA do aprovador ancestral.
- **Fechamento bloqueado por pendências.** O botão Fechar só libera sem pendências de conciliação, com orientação visível — dependência saudável e explicada.
- **Fundamentos do backend.** Dinheiro em centavos, valor positivo, categoria validada contra o pacote ministerial, trava de lançamentos após prestação, negação de concessão auditada em transação independente.
- **Líder sem acesso administrativo.** Navegação mínima (Início, Agenda, Grupos, Escalas, Avisos); sem Pessoas, sem Acessos — conforme SPEC-F02.

## Achados P0 — corrigir antes de qualquer implementação real

### 1. Revogação genérica no mock — secretaria local aparenta poder revogar tesoureiro/secretaria

Na tela de Acessos, o botão Revogar fica habilitado para **todas** as concessões visíveis apenas porque o perfil possui `acessos:revogar`; não há verificação por papel da concessão. Validado em browser: secretaria local da Igreja Esperança tinha Revogar habilitado em concessões que ela jamais poderia criar. A SPEC-F02 é inequívoca: secretaria local concede e revoga **somente `LIDER`** (§2 e §9). O backend real está correto (`revogar` passa pela mesma `exigirDelegacao` da concessão) — ou seja, é o mock que ensina errado. A UI precisa decidir por linha: papel × unidade × abrangência × vigência × MFA do operador.

### 2. Fixtures contradizem o domínio — parcialmente corrigido nesta rodada

- ~~`AC-03`: `LIDER` com abrangência `UNIDADE_E_SUBORDINADAS`~~ — **corrigido em 2026-12-05** para `SOMENTE_UNIDADE`.
- ~~Lideranças de grupo incoerentes com a unidade das pessoas~~ — **corrigido**: líderes, regentes e escalas agora pertencem às igrejas dos respectivos vínculos.
- `AC-01`: `SECRETARIA` no nó `ministerio`, que não é unidade operacional — **permanece aberto**; depende da decisão estrutural sobre o nó raiz (D-0017).

O item de revogação genérica (achado 1) permanece aberto.

### 3. Prestação de contas sem devolução nem correção — o fluxo financeiro não fecha

A máquina de estados do backend é ABERTO → PRESTADO → APROVADO, **terminal**. Não existe devolução para ajuste — o fluxo mais comum da vida real — nem reabertura, nem estorno. No mock, "Devolver" existe na UI mas usa motivo fixo hardcoded e não gera trilha. Consequência: erro descoberto após aprovação não tem solução legítima. Já há decisão pendente D-0019 com a Comissão de Contas; esta auditoria confirma que é bloqueador do fluxo local, não refinamento. A proposta de estados está no item 3 das recomendações P0 abaixo.

### 4. Inconsistência escopo exato × hierárquico no backend

- **Pessoas:** cadastrar usa autorização hierárquica (secretaria setorial pode cadastrar na igreja subordinada), mas listar ativas exige concessão exata — o operador cadastra e não consegue ver o que cadastrou.
- **Tesouraria:** registrar, prestar e listar lançamentos são exatos; o consolidado agrega a subárvore. Resultado: o superior vê o total da igreja local mas nunca os lançamentos individuais — nem quando devolve uma prestação, momento em que precisaria apontar o lançamento problemático.

A regra de M09 já diz "expansão para detalhe exige permissão própria" — falta definir **qual** permissão e **como** ela é concedida. Isso não é bug isolado; é decisão de desenho ausente, registrada como D-0030.

## Achados P1 — desenho de produto necessário

### 5. Relatórios: emissão formal inexistente em qualquer nível; acesso local assimétrico

Validado: secretaria local não acessa `/gestao/relatorios` (bloqueado); tesoureiro local acessa, mas encontra apenas painel de barras — sem exportação, sem seleção de período, sem parâmetros, sem registro de emissão. F06/F26 e a regra de M09 pedem mais: emissão com origem, período, completude e auditoria. A concepção correta, agora especificada na [SPEC-F26](../03-especificacoes/funcionais/spec-f26-relatorios-por-nivel.md): **emissão local não depende de permissão superior** — secretaria local emite relatórios operacionais da própria igreja (rol, cadastros incompletos, solicitações), tesoureiro local emite livro-caixa/prestação da própria igreja; o que depende de nível superior é a **consolidação** acima do próprio escopo.

### 6. Documentos totalmente bloqueados no nível local — contradiz F06

Validado: todos os botões Emitir desabilitados para a secretaria local, porque `documentos:emitir` só existe em perfis superiores/pastorais. Mas F06 define "emissor local/setorial/principal **conforme o tipo documental**" — bloquear tudo é tão errado quanto liberar tudo. Falta a matriz por tipo documental (declaração de vínculo, carta de transferência, ata de batismo, documentos institucionais), que depende da pesquisa de fluxos reais (D-0003). Adicionalmente, mesmo onde a emissão existe no mock, ela é só mudança de status: sem PDF, numeração, versão de modelo, assinatura ou trilha — enquanto F06 pede "PDF, numeração e histórico" já no MVP.

### 7. Fila de solicitações sem custódia visível

Validado: secretaria local vê a fila com todos os botões de aprovação desabilitados. A dependência de nível superior existe, mas é imposta sem explicação: a linha não diz etapa atual, quem é o responsável pela próxima ação, o que a secretaria local pode fazer agora, prazo ou motivo de devolução. A competência precisa ser por tipo/etapa — triagem e conferência de dados mínimos são da secretaria local (concepção §7, tabela de fluxos: "Triagem — secretaria de origem"); aprovação pastoral é do dirigente; homologação de trâmite atribuído é do setor.

### 8. Cadastro "Nova pessoa" do mock incompatível com o domínio

Validado: o formulário pede apenas nome, telefone, unidade e "cargo" em texto livre. Problemas: (a) o backend exige categoria de vínculo e início de vigência; (b) "cargo" em texto livre mistura função eclesiástica com papel de software — ser presbítero não é concessão `SECRETARIA`, e essa confusão é justamente o que F02/F30 separam; (c) não há deduplicação orientada por nome/telefone/data de nascimento; (d) CPF, opcional no cadastro básico, nem aparece. A proposta de fluxo único reutilizável está na [SPEC-F03](../03-especificacoes/funcionais/spec-f03-cadastro-de-pessoas.md).

### 9. Capabilities efetivas não são calculadas no servidor

O mock usa presets estáticos perfil×nível; o backend expõe concessões brutas em `/api/v1/me/capabilities`, sem derivar o que o operador pode fazer em cada unidade. O comentário do próprio controller prevê que ele deveria substituir os presets. Sem isso, a tela real não terá de onde calcular menus, ações por linha (conceder/revogar/homologar/emitir) e estados de MFA pendente.

## Achados P2 — robustez e preparação

- ~~Auditoria de líderes inconclusiva por falta de fixtures~~ — **concluída nesta rodada**; ver a seção [Recorte de líderes](#recorte-de-líderes). Pendência de desenho que permanece: matriz de MFA para ações de `LIDER` (D-0032).
- **MFA do mock é checkbox** — aceitável no protótipo, mas as telas precisam modelar os estados reais desde já: MFA pendente bloqueia capability privilegiada sem derrubar a sessão; step-up com validade temporal; erro de servidor quando o fator expira.
- **Estorno só existe como capability do mock** — não há implementação nem desenho de efeitos na prestação (depende de D-0019).
- **Tabela financeira em mobile** corta colunas sem affordance claro de rolagem horizontal — registrar para a etapa de adaptação responsiva.
- **Backend: aprovação de fechamento aceita qualquer concessão de TESOUREIRO/SECRETARIA/ADMINISTRACAO em qualquer ancestral**, sem granularidade de capacidade nem verificação de abrangência — provavelmente correto na essência (quem homologa é o nível imediatamente superior), mas merece revisão quando D-0030 for decidida: deve ser o ancestral **direto** ou qualquer ancestral?

## Recorte de líderes

Complemento validado em browser na mesma data, após correção dos fixtures. Perfil exercido: `lider:igreja` como **líder do grupo de jovens da Igreja Esperança**.

### Modelo de domínio levantado (base para a futura spec de M03)

Registrado a partir da descrição do próprio ministério — vale como hipótese de desenho validada com o usuário, não como levantamento de campo encerrado:

- **Grupos congregacionais:** senhoras; homens (em geral obreiros casados); jovens (maiores de 18, solteiros); adolescentes (13 até completar 18); crianças (até completar 13). Em algumas igrejas há também **coral**, no mesmo esquema dos demais.
- **Nem toda igreja tem todos os grupos** — a ausência de um grupo não é erro de cadastro nem pendência. Os fixtures agora refletem isso: a Igreja Esperança não tem homens nem coral; Monte Horebe não tem jovens nem adolescentes, mas tem coral; Betel tem apenas senhoras e crianças.
- **Liderança:** cada grupo tem de 1 a 3 líderes — também chamados de **coordenadores** ou **conselheiros** conforme o grupo — e de 1 a 3 **regentes**. A variação de vocabulário é configuração ministerial/de grupo, não papel de software distinto.
- **Rotina central:** os grupos se alternam cantando nos cultos de domingo; a escala de regente e vocais é a operação semanal do líder.
- **Eventos:** saídas, encontros, acampamentos — e o evento central de cada grupo, o **congresso anual**, com data definida top-down pela Sede Setorial (para não colidir entre igrejas do setor) e organização própria: levantamento de fundos, tema, pregador. O detalhamento da organização de congressos fica para a spec de M03 — no protótipo há liberdade poética deliberada.
- **Elegibilidade por perfil** (faixa etária, estado civil, função ministerial) é regra de composição dos grupos — hoje não modelada; candidata a validação cadastral futura.

### Validado como correto

- **Recorte departamental disciplinado.** O líder de jovens vê apenas o grupo de jovens — não vê senhoras, adolescentes ou crianças **da própria igreja**. O mesmo vale para escalas: a escala das senhoras no culto de 20/12 não aparece no seu recorte. Eventos gerais da igreja (cultos) aparecem para todos. Esse é exatamente o comportamento de F09/F10: líder opera o próprio grupo, acompanha a vida da igreja.
- **Fluxo de escalas exercitável de ponta a ponta.** 8 escalas no recorte; confirmar participação pendente, publicar escala em rascunho (27/12) e substituir participante — com candidatos priorizando a mesma unidade (16 disponíveis sinalizados).
- **Comunicação top-down alcança o líder.** O aviso do setor sobre as datas dos congressos de 2027 e o aviso local de levantamento de fundos aparecem na caixa do líder — o fluxo de informação sede setorial → líder local existe e funciona.
- **Congresso na agenda.** O congresso de jovens (fev/2027, três dias) aparece ao navegar para o mês correspondente — correto para uma visão de calendário mensal.
- **Bloqueios conforme SPEC-F02.** Líder não acessa Pessoas nem Acessos, por menu ou URL direta.
- **Estrutura de liderança visível.** A página de grupos mostra líderes e regentes com contagens — e a secretaria da mesma igreja vê todos os 6 grupos, confirmando que o filtro é do papel, não do dado.

### Gaps encontrados no recorte de líderes

1. **Participação em grupo não é modelada — o gap estrutural do recorte.** `GroupItem` tem apenas contagem de participantes; não existem membros do grupo. Consequências: a substituição aceita qualquer membro ativo da igreja (não preferencialmente participantes do grupo nem, no caso de regente, outros regentes); não há como alertar conflito de horário por pessoa (exigido no MVP de F10); não há cobertura/completude de escala por grupo. Sem modelar participação, a futura spec de M03 não se sustenta.
2. **A participação do grupo no culto não é uma entidade.** A rotina central — qual grupo canta em qual domingo, o rodízio — existe hoje apenas implicitamente, deduzida das escalas individuais. Falta o conceito de "grupo X canta no culto Y" como atribuição coletiva, da qual pendem regente, vocais e ensaio preparatório.
3. **Substituição sem memória.** Trocar participante não registra quem saiu nem o motivo — a escala só guarda a pessoa atual. F10 pede confirmação/recusa com rastro; recusa com motivo é inclusive informação operacional importante para o líder.
4. **Congresso sem horizonte.** O evento mais importante do ano do grupo só é visível navegando meses à frente no calendário; não há destaque de longo prazo nem trilha de organização (tema, pregador, levantamento de fundos). Deliberado neste recorte — registrar como requisito da spec de M03 junto com o fluxo top-down de definição de datas.
5. **Copy e affordance menores.** Status exibido cru como "substituicao", sem acentuação; botão Confirmar em escala já confirmada tem distinção visual fraca de desabilitado.
6. **MFA de líder permanece decisão aberta** (D-0032) — quais ações exigem: ver contatos de participantes, editar escala alheia, publicar aviso.

### Efeito nas recomendações

O item 10 das recomendações P2 (fixtures de líder) está **concluído**. Entra no lugar, como prioridade de desenho para M03: **modelar participação em grupo e a atribuição coletiva do grupo no culto** — são as duas peças sem as quais escalas, conflitos e substituições ficam estruturalmente incorretos, não apenas simplificados.

## Recorte do pastor local (dirigente)

Complemento final validado em browser na mesma data, após ajustes no mock.

### Modelo de domínio levantado

- **Uma igreja tem de 1 a 2 pastores** — dirigente e, quando há, co-pastor/pastor auxiliar. Todos os demais papéis da igreja estão abaixo do pastor: ele é a autoridade máxima do nível local.
- **Supervisão de secretaria e tesouraria:** o pastor visualiza os módulos de tesouraria e secretaria da própria igreja. Na secretaria pode também editar (cadastros, rotinas); na tesouraria a supervisão é **somente leitura** — lançar, confirmar e fechar prestação continuam com o tesoureiro, e a homologação com o nível superior.
- **Comunicação dirigida:** o pastor emite comunicados para a audiência que escolher — toda a igreja, só líderes/coordenadores, só regentes em geral, ou grupos específicos escolhidos um a um (ex.: só jovens e crianças).

### Implementado no mock e validado em browser

- **Tesouraria read-only por construção de capabilities:** `PASTORAL_BASE` ganhou `tesouraria` sem `tesouraria:lancar/confirmar/homologar/estornar` — o módulo abre, mas zero botões de escrita habilitados (validado: 0 ações de editar/confirmar disponíveis). O modelo de capabilities por ação já existente sustentou o requisito sem nenhum tipo novo — evidência de que a granularidade capability-por-ação é a certa.
- **Audiência estruturada em avisos:** `NoticeItem.grupoIds` + vocabulário controlado (`Toda a igreja`, `Liderança`, `Regentes`, `Grupos específicos`, `Departamento`). O formulário de publicação exige escolher ao menos um grupo quando a audiência é de grupos específicos.
- **Matriz de visibilidade validada:**

  | Aviso | Pastor | Secretaria | Líder de jovens |
  |---|---|---|---|
  | A regentes (A-13) | vê (supervisão) | vê | **não vê** |
  | Grupos específicos — senhoras (A-14) | vê | vê | **não vê** |
  | Grupos específicos — jovens (A-15) | vê | vê | **vê** |
  | Liderança setorial (A-12) | vê | vê | **vê** |

- **Estimativa de destinatários por audiência:** líderes/regentes contados das estruturas de grupos; grupos específicos somam participantes dos grupos escolhidos (validado: vigília de jovens = 21 destinatários estimados).

### Gaps e observações do recorte

1. **Regentes não têm perfil no backoffice** — avisos a regentes são visíveis no admin apenas para supervisão (pastor/secretaria); o recebimento real é superfície do app de membros. Decisão coerente com o recorte, a registrar na spec de M03/M14.
2. **Segundo pastor não muda o modelo** — co-pastor é simplesmente outra concessão `DIRIGENTE` na mesma unidade; nada no mock diferencia titular de auxiliar. Se a operação real distinguir atos privativos do dirigente titular (ex.: assinar cartas, aprovar atos pastorais), a spec de papéis precisará de qualificação na concessão — pendência para a entrevista do nível setorial.
3. **Ciência consolidada, não individual** — o acompanhamento de ciência por pessoa (quem leu o comunicado dirigido) é necessidade real do pastor ("os líderes viram?"), hoje projetada só como percentual por unidade. Registrar como requisito de M14.
4. **Concessão de acessos pelo pastor** — o mock já permite ao dirigente conceder `LIDER`/`SECRETARIA` localmente (matriz de delegação existente); combinar com a revogação por papel do achado P0-1, que permanece aberto.

## EBD — Escola Bíblica Dominical

Levantado com o usuário na mesma data; ainda **não implementado no mock** — é trabalho de módulo, registrado aqui como modelo de domínio e guia para a rodada própria (candidata a spec de M03/M09, conforme recorte).

### Modelo de domínio levantado

- **Estrutura:** a EBD da igreja organiza-se em **classes (salas)**. Diferente dos grupos congregacionais — que têm tipos conhecidos (senhoras, jovens…) — a composição das salas **varia livremente por igreja**: não há catálogo fixo, e a ausência de uma sala não é pendência.
- **Superintendência:** 1 a 3 superintendentes por EBD coordenam todo o trabalho — definem recessos, eventos de finalização de trimestre, material didático, e **organizam o pedido e a compra das revistas** (CPAD, editora oficial do ministério). O ritmo da EBD é **trimestral** — ciclo das revistas, encerramento e abertura de trimestre.
- **Professores:** 1 a 3 por sala, com **escala interna** de quem ensina em cada domingo; podem **compartilhar materiais** com suas salas.
- **Matrícula e chamada — sala não é grupo:** existe um sistema de matrículas por sala com controle de faltas. A sala das senhoras costuma coincidir em grande parte com o grupo de senhoras, **mas as populações são independentes** — pode haver irmãs matriculadas na sala sem participar do grupo, e participantes do grupo não matriculadas na sala.
- **Caixa de departamento — vale para todos os grupos, não só EBD:** em geral os líderes organizam o caixa do próprio grupo, **ou delegam a um tesoureiro do grupo, que pode ou não fazer parte da liderança**. É o dinheiro de levantamento de fundos (congressos, eventos) — hoje fora da tesouraria oficial da igreja.

### Implicações de modelagem para o produto

1. **O gap estrutural de participação agora tem duas formas confirmadas.** Participação em grupo e matrícula em sala são vínculos independentes com populações sobrepostas. O conceito unificador é **vínculo de pessoa com coletivo** (grupo, sala, coral…), com tipo e atributos próprios: matrícula tem data, situação e histórico de frequência; participação em grupo tem função (membro, regente). Sem essa entidade, nem escalas nem chamada se sustentam — reforça o gap nº 1 do recorte de líderes como **a** prioridade de desenho de M03.
2. **Chamada/frequência dominical por sala** — registro de presença com data, superfície natural do professor (app de membros ou backoffice simplificado). Frequência baixa e faltas consecutivas são insumo de cuidado pastoral — mas cuidado com o que vira indicador visível a quem (recorte de privacidade, mesmo dentro da igreja).
3. **Liderança de departamento × liderança de coletivo.** O superintendente não é "líder de mais um grupo": coordena a EBD inteira (departamento de ensino). O modelo de concessão `LIDER` precisa distinguir âmbito — departamento todo ou coletivo específico — o que a SPEC-F02 já previa em rascunho ("exige departamento") e agora ganha caso concreto.
4. **Escala de professores é o mesmo motor de F10** com recorte menor — quem ensina em qual domingo, dentro da sala.
5. **Revistas CPAD — fluxo trimestral de pedido:** matriculados por sala → quantidades por tipo de revista → pedido consolidado → compra → distribuição. No mínimo um workflow interno de quantidades e status; integração com a editora é especulação futura, não requisito.
6. **Caixa departamental é decisão de produto, não detalhe.** Formalizar ou não os caixas de grupo na plataforma mexe com dinheiro informal, rastreabilidade e a figura do tesoureiro de grupo delegado (que pode nem ser liderança). Registrada como decisão pendente D-0033.

### Estado atual do mock

As classes aparecem como grupos genéricos (`EBD — classe de adultos/jovens`) com o campo `lideres` fazendo as vezes de professores — suficiente para navegação da demo, divergente do domínio em vocabulário e estrutura (sem superintendência, matrícula ou chamada). Não corrigir às pressas: a implementação correta depende do modelo de vínculo com coletivo (item 1) e da rodada própria de EBD.

## Log de implementação do plano (mock)

Registro contínuo do que a implementação revela — complementa, não substitui, os achados.

### F0 — correções estruturais (concluída em 2026-12-05)

- **P0-1 fechado no mock:** revogação avalia cada concessão pela matriz de delegação (papel × perfil), validada em browser — secretaria local revoga `LIDER` e não revoga `TESOUREIRO`. Permanece aberta a evolução para matriz completa papel×unidade×abrangência×MFA na implementação real.
- Fixture de coerência criada: `AC-07` — o líder de jovens da Esperança agora tem concessão `LIDER` (antes a liderança existia no grupo sem acesso correspondente).
- Copy: status de escala exibe "substituição" acentuado.
- **Dívida encontrada e quitada:** a suíte e2e tinha contagens obsoletas da expansão de fixtures (16→34 pessoas etc.) e um strict-mode no calendário — corrigidas; o servidor dev precisa bind IPv4 para o e2e (`--host 127.0.0.1`).

### F1 — vínculos e coletivos (concluída em 2026-12-05)

Implementada a SPEC-F09 no mock. O que a implementação revelou:

1. **A gestão de vínculos nasceu como capability própria (`grupos:gerenciar`)** — não foi preciso papel novo nem exceção: secretaria, pastor e administração gerenciam; o líder vê a composição do próprio grupo mas **não** gerencia vínculos, exatamente a matriz da SPEC-F09. Evidência adicional de que capabilities por ação sustentam o modelo.
2. **A substituição em escala mudou de natureza:** de "qualquer pessoa ativa da unidade" para ranking por vínculo real — regente do grupo primeiro em regências, participantes do grupo, depois unidade. O gap estrutural nº 1 do recorte de líderes está **parcialmente fechado**: participação em grupo existe; **matrícula em sala continua pendente** para a F4 (EBD).
3. **Homônimos reais já estavam nos fixtures** — P-0001 e P-0011, ambas "Maria Fernanda Ribeiro", em unidades diferentes, com transferência pendente entre elas. O par serve de caso de deduplicação; nada a corrigir.
4. **Liderança de coletivo ainda é exibição textual** — os arrays `lideres`/`regentes` de nomes não foram migrados para nomeações tipadas (entidade `Nomeacao` já existe). A migração é pré-requisito para âmbito de concessão `LIDER` e para a superintendência da F4 — registrar como dívida técnica deliberada da próxima fatia.
5. **Encerramento de vínculo preserva histórico** (`fim`), nunca exclui — alinhado ao critério de aceite 5 da SPEC-F09; reativação de vínculo encerrado reaproveita o mesmo registro.
6. **Instituir liderança é ato pastoral — e a implementação quase errou.** Correção do usuário em 2026-12-05: instituir líderes (e regentes) é papel do pastor. A primeira versão da gestão de vínculos permitia à secretaria incluir vínculo com função de regente — corrigido para capability própria `grupos:nomear`, presente apenas no preset pastoral; a secretaria gerencia apenas participantes, e a UI explica o bloqueio em vez de escondê-lo ("ato do pastor"). Lição registrada: funções organizacionais com peso eclesiástico não são atributo de vínculo comum — a migração para nomeações tipadas (item 4) torna isso estrutural.

## Divergências mock × backend × spec — resumo

| Tema | SPEC/concepção | Backend | Mock | Veredito |
|---|---|---|---|---|
| Revogar concessão | Mesma matriz da concessão (F02 §9) | Correto (`exigirDelegacao`) | Genérico por capability | **Mock errado — P0** |
| LIDER com abrangência ampla | Proibido no recorte | Recusado em `validarConcessao` | Seed `AC-03` permite | **Fixture errado — P0** |
| Devolução de prestação | Necessária (D-0019) | Inexistente | Simulada sem trilha | **Gap real — P0** |
| Cadastrar pessoa em subordinada | Reutilizável por nível | Hierárquico | Hierárquico | Alinhado, mas ver listagem |
| Listar pessoas de subordinada | Conforme operação (D-0007) | Exato | Por subárvore do escopo | **Divergente — D-0030** |
| Emitir documentos | Conforme tipo documental (F06) | Inexistente | Tudo bloqueado no local | **Gap de produto — P1** |
| Relatórios locais | Emissão por competência (F26) | Inexistente | Secretaria sem acesso; tesoureiro com painel sem emissão | **Gap de produto — P1** |

## Recomendações priorizadas

### P0 — antes de implementação real

1. Revogação por linha no mock/UI (papel × unidade × abrangência × MFA), espelhando `exigirDelegacao`.
2. Corrigir fixtures: remover `LIDER` com abrangência ampla e concessões em nós não-operacionais.
3. Fechar D-0019 e implementar a máquina de estados completa da prestação: ABERTO → PRESTADO → APROVADO | DEVOLVIDO → (reaberto com motivo) → PRESTADO; estorno pós-aprovação com motivo, autor e contrapartida auditados.
4. Registrar e decidir D-0030 (escopo exato × hierárquico em leitura operacional e lançamento em nome de subordinada).

### P1 — desenho de produto

5. Implementar o catálogo da [SPEC-F26](../03-especificacoes/funcionais/spec-f26-relatorios-por-nivel.md) — relatórios por competência com emissão formal.
6. Levantar a matriz documental por tipo (D-0003) e destravar a emissão local dos tipos de competência local.
7. Substituir o cadastro simplista do mock pela [SPEC-F03](../03-especificacoes/funcionais/spec-f03-cadastro-de-pessoas.md) — wizard único reutilizável em todos os níveis.
8. Fila de solicitações com etapa, responsável, prazo e ação disponível por perfil — a dependência hierárquica deve ser explicada, não apenas imposta.
9. Evoluir `/api/v1/me/capabilities` para capabilities efetivas calculadas por unidade, alimentando menus e ações do front real.

### P2 — preparação das próximas auditorias

10. Fixtures completos de líder local (grupo, escala, participantes) e nova rodada de auditoria do recorte de liderança.
11. Fechar a matriz de MFA para ações de `LIDER` (D-0032).
12. Modelar no protótipo os estados reais de MFA pendente e step-up com validade.

## Próximos níveis

Esta auditoria cobriu a Igreja local por completo — secretaria, tesouraria, liderança **e pastor/dirigente**. As próximas rodadas sugeridas, na ordem: (1) Sede Setorial — onde os achados de consolidação, trâmites atribuídos, escopo hierárquico e a definição top-down de congressos se manifestam de fato; (2) Sede do Ministério — governança, estrutura e administração de concessões privilegiadas. Antes de qualquer uma, o desenho de M03 (participação em grupo + atribuição coletiva no culto) destrava a spec de grupos e escalas.
