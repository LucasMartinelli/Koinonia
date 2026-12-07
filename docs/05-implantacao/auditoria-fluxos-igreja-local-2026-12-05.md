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
- **Rotina central:** nos cultos de domingo todos os grupos cantam como regra; a escala semanal do líder é a representação do próprio grupo, com regente e vocais. Não há rodízio entre grupos.
- **Eventos:** saídas, encontros, acampamentos — e o evento central de cada grupo, o **congresso anual**, com data definida top-down pela Sede Setorial (para não colidir entre igrejas do setor) e organização própria: levantamento de fundos, tema, pregador. Congressos em geral duram de um a quatro dias, frequentemente em final de semana e podendo incluir quinta e sexta, mas duração e composição são configuração do evento, não regra fixa. O detalhamento da organização de congressos fica para a spec de M03 — no protótipo há liberdade poética deliberada.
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
2. **A participação do grupo no culto — correção de domínio (usuário, 2026-12-05): não há rodízio.** Nos cultos de domingo todos os grupos cantam, como regra; não existe a pergunta "qual grupo canta neste domingo". O que se escala é a representação de cada grupo no culto — regente e vocais de cada um —, gestão interna do líder do grupo. Exceções (eventos especiais, congressos, participações avulsas) existem, mas não constituem um sistema de rodízio. Consequência de modelagem: não é preciso entidade de atribuição coletiva nem motor de rodízio — as escalas individuais por grupo, recortadas por departamento, são o modelo correto e suficiente. Ensaio preparatório, quando houver, é agenda do grupo, não atributo da escala.
3. **Substituição sem memória.** Trocar participante não registra quem saiu nem o motivo — a escala só guarda a pessoa atual. F10 pede confirmação/recusa com rastro; recusa com motivo é inclusive informação operacional importante para o líder.
4. **Congresso sem horizonte.** O evento mais importante do ano do grupo só é visível navegando meses à frente no calendário; não há destaque de longo prazo nem trilha de organização (tema, pregador, levantamento de fundos). Deliberado neste recorte — registrar como requisito da spec de M03 junto com o fluxo top-down de definição de datas.
5. **Copy e affordance menores.** Status exibido cru como "substituicao", sem acentuação; botão Confirmar em escala já confirmada tem distinção visual fraca de desabilitado.
6. **MFA de líder permanece decisão aberta** (D-0032) — quais ações exigem: ver contatos de participantes, editar escala alheia, publicar aviso.

### Efeito nas recomendações

O item 10 das recomendações P2 (fixtures de líder) está **concluído**. Entra no lugar, como prioridade de desenho para M03: **modelar participação em grupo** — peça sem a qual escalas, conflitos e substituições ficam estruturalmente incorretos, não apenas simplificados. A hipótese inicial de atribuição coletiva do grupo no culto foi descartada pela correção de domínio do item 2: como todos os grupos participam, não há rodízio nem atribuição coletiva a modelar.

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


## O que a implementação da F2 revelou (escalas corretas, 2026-12-05)

1. **Trilha da escala como cidadã de primeira classe.** Substituir sem memória era o estado anterior — quem saía simplesmente desaparecia. Agora substituição, confirmação e publicação gravam trilha com data, de/para, motivo e autor; a UI expõe a trilha no detalhe. O motivo é opcional mas incentivado — decisão de UX deliberada: obrigatório geraria preenchimento vazio ("-", "pq sim"); opcional com placeholder exemplificando colhe o valor real quando existe.
2. **Conflito de horário é alerta, não bloqueio — nos dois sentidos.** O participante atual escalado em outra atribuição no mesmo dia gera aviso no detalhe; e o candidato a substituto já escalado no dia aparece sinalizado no próprio seletor ("⚠ já escalada neste dia"), sem impedir a escolha — a exceção legítima existe (culto de manhã + ensaio à tarde é conflito de dia, não de horário). Granularidade por dia é suficiente no mock; por horário real é trabalho da spec de F10 com os horários dos eventos.
3. **Correção de domínio absorvida: não há rodízio.** A primeira versão da visão coletiva foi concebida como rodízio ("qual grupo canta em qual domingo"); o usuário corrigiu — todos os grupos cantam nos domingos. Os fixtures foram enriquecidos para refletir isso: cada culto de celebração da Esperança agora tem escalas de senhoras **e** jovens no mesmo dia, inclusive no rascunho de 27/12. Efeito colateral feliz: o painel de participação dos coletivos, concebido para mostrar rodízio, torna-se a leitura correta da realidade sem nenhuma mudança estrutural — e a lacuna da "entidade de atribuição coletiva" simplesmente desaparece do backlog, porque não há o que atribuir: a participação é o padrão, não a exceção.
4. **O recorte departamental vale também para a visão coletiva.** O líder de jovens vê no painel apenas a participação do próprio grupo nos cultos (suas escalas são o recorte); o pastor vê todos os grupos — a mesma fonte filtrada por escopo serve aos dois sem código adicional.
5. **Secretaria local não acessa escalas — e isso é coerente, não falha.** A validação revelou o redirecionamento da secretaria para `sem-acesso` em `/gestao/escalas`: escalas são operação departamental dos líderes, com supervisão pastoral; a secretaria nunca teve a capability no mock. O desenho se sustenta — na prática da igreja, a secretaria não monta nem confirma escala de grupo nenhum. Registrado para a spec de F10 como decisão consciente, não omissão.


## O que a implementação da F3 revelou (ciência individual, 2026-12-05)

1. **Ciência individual responde "os líderes viram?" nome a nome.** Avisos dirigidos (liderança, regentes, grupos, departamento) agora resolvem destinatários individuais — participantes por vínculo real, líderes/regentes por nomeação — e o detalhe lista quem tomou ciência com data e quem está pendente. O percentual deixou de ser número solto: é derivado (3 de 6 = 50%). Validação: vigília de jovens mostra Rafael ✓ 04/12, Priscila pendente — a pergunta pastoral respondida direto.
2. **A resolução de destinatários virou peça única no repositório** (`destinatariosDoAviso`), consumida pela contagem da tabela, pela lista individual e pelo registro de ciência — antes eram duas lógicas paralelas (contagem na página, nada no serviço) que inevitablemente divergiriam.
3. **A dívida das nomeações tipadas cobrou de novo:** líderes existem só como nomes de exibição nos grupos, então a resolução líder→pessoa é por nome dentro da unidade — funciona nos fixtures, mas é frágil a homônimos (e o fixture tem homônimas de propósito). Quando nomeações virarem entidade com `pessoaId` (pré-requisito da F4), essa resolução vira trivial e à prova de homônimo.
4. **Ciência de "toda a igreja" permanece consolidada** — centenas de destinatários não se auditam nome a nome no backoffice; a individualidade vale para audiências dirigidas, que é onde a pergunta pastoral existe. Divisão registrada como decisão, não acidente.
5. **No produto real, ciência nasce da leitura no app de membros** — o botão "registrar ciência" do mock simula o próximo pendente lendo. Fica explícito que não há ato administrativo de "dar ciência por alguém": ciência é fato do destinatário, não do emissor.


## O que a implementação da F4 revelou (EBD — primeira fatia, 2026-12-05)

1. **Matrícula já era vínculo — a SPEC-F09 pagou o custo antes.** Nenhuma entidade nova foi necessária para matricular: salas são coletivos de ensino e a matrícula é a participação neles, com a independência de populações que a spec decidiu (a classe de adultos tem Maria Fernanda e Marcos, que não dividem grupo nenhum). O que a EBD adicionou foi a *leitura* própria desse vínculo — vocabulário de matrícula, frequência por aluno — e a confirmação de que grupo e sala compartilham motor sem compartilhar população.
2. **Presente por padrão é a decisão que faz a chamada caber num minuto.** A lista abre com todos presentes; o professor desmarca quem faltou. Na validação: 5 matriculados abrem como "5 presentes de 5" — o ato dominical é exceção, não confirmação um a um. E chamada já registrada reabre para correção com os registros carregados, não com duplicidade.
3. **Frequência individual vive no lugar certo — e só nele.** Marcos Vinícius, candidato a batismo com 3 faltas seguidas, aparece sinalizado na listagem de salas e nas matrículas; ao faltar de novo na chamada registrada em validação, o contador subiu para 4 ao vivo. É exatamente o dado de cuidado pastoral da SPEC-F11 — e não vaza para líder de grupo nenhum, porque EBD é superfície de pastor/secretaria/administração, não de operação de grupo.
4. **Visitante avulso sem cadastro implícito** entra como nome livre na chamada e contamina apenas a contagem de presentes do dia — nunca vira pessoa nem matriculado. Validação: 06/12 fechou com "5/6 presentes" (5 matriculados menos Marcos + 1 visitante).
5. **O que ficou de fora desta fatia — e por quê:** superintendência como gestão (instituir/destituir professores, criar salas) depende das nomeações tipadas — a dívida que já cobrou três vezes; escala interna de professores é o motor de F10 com recorte menor; ciclo CPAD trimestral e materiais compartilhados são superfícies próprias. Tudo registrado no plano como continuação da F4, não como esquecimento.


## O que a continuação da F4 revelou (matrícula e consolidação, 2026-12-05)

1. **A secretaria de EBD como papel operacional é absorvida pelo sistema** — decisão de produto registrada na SPEC-F11. A grade alunos × domingos (presente ●, falta ○, não-matriculado —) é literalmente o relatório que uma pessoa compilaria à mão; sendo automática e contínua, a visão fica sob gestão direta da superintendência. Primeiro caso no produto de um papel organizacional que o software não reproduz, mas extingue.
2. **Matrícula é gestão de vínculo com vocabulário próprio** — mesmos métodos de participação (adicionar/encerrar, já validados na F1), mesma regra de elegibilidade-que-orienta-mas-não-bloqueia; o que muda é a leitura: candidatos filtrados à unidade da sala, histórico preservado no encerramento. Validado browser: ciclo completo matricular→aparecer→encerrar→sair, com o detalhe de que a pessoa encerrada volta a ser candidata elegível — comportamento correto e desejável.
3. **Licão de concorrência entre agentes**: trabalho paralelo no mesmo workspace deixou a árvore intermediária quebrada (interface exigindo `data`/`motivo` sem call-sites atualizados), o que derrubou build, testes e hot-reload de **todo o workspace** — nenhum agente valida nada enquanto outro está no meio do voo. Duas conformidades mecânicas mínimas foram aplicadas para destravar (data no createTransaction; prompt de motivo no estorno) — o design definitivo pertence ao agente do wizard. Registrado para a coordenação de trabalho paralelo: fatias por agente devem ser disjuntas em arquivos ou a verificação completa só vale após ambos verdes.

## O que a implementação da F5/F6 revelou (cadastro, aniversariantes e ciclo da tesouraria — 2026-12-05)

1. **Cadastro inicial mínimo não precisa ser raso — precisa ser honesto sobre completude.** O novo formulário de pessoa tem nome completo validado em duas partes, categoria de vínculo homologada em seleção, início de vigência, nascimento, contatos, CPF opcional com dígitos verificados e foto — mas telefone/e-mail/nascimento são opcionais de propósito: o que faltou vira pendência visível de completude ("sem nascimento", "sem foto", "sem contato") na listagem e na ficha, em vez de bloquear o atendimento presencial. O cargo em texto livre saiu do cadastro, como a SPEC-F03 manda.
2. **Deduplicação orientada muda o momento da decisão.** A verificação acontece antes de gravar e apresenta os candidatos com unidade, nascimento (dia/mês) e o motivo da semelhança — mesmo nome ou mesmo CPF. Na validação em browser, cadastrar "Maria Fernanda Ribeiro" (homônima real das fixtures em duas igrejas) abriu o painel de confirmação em vez de criar a terceira pessoa. As opções são fiéis à spec: abrir a ficha existente ou confirmar que é pessoa distinta.
3. **Aniversariantes provaram que dado cadastral é feature de secretaria, não de tesouraria.** A lista da semana e do mês vive em Pessoas, mostra só dia/mês, nunca ano nem telefone, sinaliza menores de idade e exporta CSV com a mesma disciplina. Marcos Vinícius (menor, com responsável) aparece marcado — e a contagem de cadastros sem nascimento fecha o ciclo com a completude. Ficou fora desta fatia: preferência individual de divulgação (F05 depois) e o relatório formal emitível (F7/F26).
4. **Na tesouraria, o essencial do ciclo coube em três atos com trilha.** Data do lançamento (retroativa ou não) passou a ser escolhida no formulário em vez de sempre hoje; estorno e devolução de prestação agora exigem motivo digitado em dialog — nada de motivo fixo nem prompt nativo — e o motivo fica visível na própria listagem/prestação. Comprovante é anexado no lançamento e aparece na linha. O que continua fora: anexo com conteúdo real (o mock guarda só o nome do arquivo), detalhe/expansão do lançamento com trilha completa, correção após homologação e livro-caixa emitível — todos dependentes das decisões D-0019/D-0026/D-0031 e da fatia F7.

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

Esta auditoria cobriu a Igreja local por completo — secretaria, tesouraria, liderança **e pastor/dirigente**. As próximas rodadas sugeridas, na ordem: (1) Sede Setorial — onde os achados de consolidação, trâmites atribuídos, escopo hierárquico e a definição top-down de congressos se manifestam de fato; (2) Sede do Ministério — governança, estrutura e administração de concessões privilegiadas. Antes de qualquer uma, transformar o domínio corrigido em specs de M03/F10 e de organização de congressos destrava a implementação real.


## Atualização de implementação — nomeações tipadas e superintendência de EBD (2026-12-05)

- `lideres`/`regentes` deixaram de ser arrays de nomes. `Nomeacao` ganhou `tipo` e `grupoId`; participação voltou a ser apenas vínculo/matrícula. Isso elimina a resolução por homônimo em avisos e ordena candidatos de escala por vínculo tipado.
- A implementação confirmou a separação de autoridade da SPEC-F09/F11: pastor/dirigente institui líderes e regentes (`grupos:nomear`); a superintendência institui/destitui professores e cria/dissolve salas (`ebd:gerir`); a secretaria mantém apenas matrículas e acompanhamento.
- Dissolução de sala é lógica, nunca destrutiva: encerra matrículas e professorado ativos na data do mock e preserva chamadas/histórico. A unidade passou a filtrar nomeações administrativas para não confundir professor/líder de coletivo com responsável institucional.
- Validação: `npm run verify` verde em `projects/admin`; browser validou coordenador/superintendência criando sala e secretaria sem ações de gestão da EBD, mas mantendo matrículas.

## Atualização de implementação — cadastro completo, aniversariantes, ciclo da tesouraria e relatórios operacionais (2026-12-05)

- **Pessoas conforme SPEC-F03**: o cadastro simplista foi substituído pelo formulário completo — nome com validação de duas partes, categoria de vínculo homologada (sem mais "cargo" em texto livre), início do vínculo, nascimento, contatos opcionais no ato, CPF opcional com dígitos verificadores e upload de foto. Deduplicação orientada antes de gravar: mesmo nome ou mesmo CPF abrem painel com candidatos e as opções de abrir a ficha existente ou confirmar pessoa distinta. Edição cadastral pela ficha com trilha; tags de completude ("sem nascimento", "sem foto", "sem contato") na listagem e na ficha.
- **Aniversariantes (F05)**: painel em Pessoas com a semana corrente e o restante do mês, exportação CSV do mês e contador de cadastros sem nascimento. Disciplina de privacidade respeitada: nunca ano de nascimento nem telefone; menores marcados apenas com a tag "menor de idade".
- **Tesouraria — ciclo essencial (F6)**: data do lançamento escolhida no formulário; estorno com motivo obrigatório em dialog (o stopgap de `prompt` nativo foi removido — bloqueava e2e e fugia ao padrão de feedback); devolução de prestação com motivo digitado, visível na linha; comprovante anexado ao lançamento com indicação na listagem.
- **Relatórios operacionais (SPEC-F26, primeira fatia)**: a página deixou de ser painel de barras e passou a catálogo por competência — parâmetros, prévia e emissão registrada na própria trilha de auditoria existente (sem repositório novo, como a spec pede). A capability `relatorios` foi concedida à secretaria local: a emissão de relatórios do próprio escopo não depende de permissão superior. Livro-caixa, lançamentos por categoria, pendências de conciliação e prestação de contas para a tesouraria; aniversariantes, cadastros incompletos e rol para a secretaria.
- **Pendências registradas**: preferência individual de divulgação de aniversário e consentimento de foto (F05 "depois"); foto como exigência condicional (carteira/obreiros) aguardando validação institucional; anexo com conteúdo real; detalhe do lançamento com trilha completa; correção pós-homologação (D-0019); contribuições identificadas (F24) dependem de decisão de privacidade.
- Validação: `npm run verify` verde; e2e de gestão e jornadas passando; browser validou deduplicação com homônimo real, painel de aniversariantes e notas de privacidade.

## Atualização de implementação — programação de cultos e agenda local (SPEC-F14, primeiro recorte, 2026-12-05)

- A grade recorrente passou a existir como coisa própria, separada das ocorrências: culto dominical semanal, EBD semanal e Santa Ceia mensal no primeiro domingo deixaram de ser eventos soltos na Igreja Esperança. Ocorrências materializadas guardam `origem`, `tipoId` e vínculo com o item de grade; eventos manuais nascem sempre como `manual`.
- Exceção não quebra recorrência: cancelar preserva a ocorrência como exceção; remanejar marca a original como `remanejado` e cria uma substituta vinculada. Na validação browser, uma Santa Ceia foi movida para outra data/horário sem afetar as edições futuras da grade.
- Edição de item de grade regenera apenas ocorrências futuras ainda agendadas e não personalizadas. Ocorrências canceladas, remanejadas ou marcadas como exceção são preservadas — incluindo o caso seed da celebração transformada pontualmente em culto evangelístico.
- O ciclo do item (`ativo/suspenso/encerrado`) tem consequência operacional: suspender/encerrar remove somente futuras ocorrências não personalizadas; reativar regenera o horizonte. Encerrado é irreversível na UI deste recorte.
- Presets ministeriais são dados e não regra embutida: a aplicação abre prévia editável, permite excluir itens e alterar título/horário/público, e copia o resultado para a grade local sem vínculo de sincronização. Os presets seed continuam proposta de mock — a validação de produto segue pendente em D-0034.
- A autoridade foi apertada além da capability genérica: `agenda:gerir` habilita a superfície, mas a grade recorrente só pode ser alterada pela própria igreja local. Sede Setorial/Sede do Ministério podem programar ocorrências do seu âmbito, porém não redefinem o ritmo recorrente de uma igreja subordinada. Líder departamental consulta a agenda e a grade, sem ações de gestão.
- A agenda passou a avisar conflito provável de mesmo local/horário sem bloquear — fiel à decisão da SPEC-F14 de que sobreposição pode ser legítima e a igreja decide.
- Simplificações registradas: exceção individual é só cancelamento/remanejamento (não há edição fina da ocorrência); o catálogo de tipos é configurável como dado, mas ainda sem superfície de administração; negações de autoridade aparecem como feedback, sem trilha separada de segurança no mock; campanhas/propósitos ainda não faziam parte da superfície validada neste primeiro recorte; a implementação posterior está registrada na atualização específica abaixo.
- Validação: `npm run verify` verde em `projects/admin` (84 testes unitários); validação browser com pastor local cobriu remanejamento de Santa Ceia, edição de item de grade, aplicação de preset com prévia editada e leitura somente consulta pelo líder.


## Atualização de implementação — página do pipeline de batismo (F10) (2026-12-05)

- O motor do batismo (repositório, seeds, efeitos integrados) foi completado com a superfície: pipeline de candidatos por etapa (levantado → em preparação → apto → encaminhado → batizado/não batizado), registro de encontros do curso pré-batismo, validação pastoral como ato humano separado da frequência, encaminhamento para edição planejada e reconciliação pós-cerimônia.
- A reconciliação é ato da igreja do candidato — validado em browser: como secretaria da Igreja Esperança, "batizado" cascateia vínculo → membro, admissão no rol e certificado emitido pela secretaria local; a contagem do pipeline e a ficha atualizam ao vivo.
- Correção de implementação registrada: o diálogo de reconciliação passou a ler a edição viva do repositório (não o snapshot do clique), refletindo cada desfecho no momento em que é registrado.
- Programação de edição batismal publica o evento na agenda automaticamente (integração F10 × F14).
- e2e de gestão atualizado para as contagens de fixtures com o novo seed do pipeline e para o menu de Relatórios da secretaria local (SPEC-F26); suítes de gestão e jornadas verdes, `npm run verify` verde.

## Atualização de implementação — séries de cultos e transferência com encerramento de vínculos (2026-12-05)

- Campanhas e propósitos entraram na superfície da agenda como **séries de programação**, não como itens permanentes da grade: têm natureza, tema, pregadores por nome de exibição, início, recorrência e quantidade prevista ou duração indefinida. As ocorrências nascem ligadas por `serieId`, com `origem: serie`, tema e pregadores propagados.
- O recorte cobre os dois casos centrais do domínio: propósito finito sequencial ("5 dias de gratidão", com exatamente cinco ocorrências) e campanha semanal sem quantidade final definida. Como no restante do mock, "indefinida" significa sem fim de negócio cadastrado — a projeção é materializada apenas no horizonte de demonstração, sem transformar indefinido em data final disfarçada.
- Encerrar uma série exige escolha explícita: manter as ocorrências já publicadas ou cancelar as futuras não personalizadas. Exceções remanejadas continuam agendadas e preservadas; escalas ligadas a ocorrências canceladas são canceladas junto.
- A interface de criação cobre recorrência diária e semanal — os padrões centrais de propósitos sequenciais e campanhas semanais. O modelo reutiliza a recorrência rica da grade, mas a UI ainda não expõe variações mensais para séries por não serem o caso operacional prioritário.
- Transferências passaram a cumprir o critério de vínculos da SPEC-F09: no aceite do destino, participações em coletivos da igreja de origem e nomeações locais são encerradas com data, preservando histórico; a igreja de destino não herda participações automaticamente.
- Validação: typecheck/lint/build verdes, 84 testes unitários passando na rodada da implementação, incluindo testes de propósito finito, campanha indefinida com exceção remanejada e transferência com encerramento de vínculos; browser validou o diálogo "Campanhas e propósitos" e a presença das ocorrências no calendário.


## Atualização de implementação — ciclo de revistas e recesso da EBD (2026-12-05)

- O pedido trimestral de revistas passou a existir como objeto operacional da superintendência, não como anotação solta: cada sala tem tipo de revista, a quantidade inicial é derivada das matrículas ativas e o total é consolidado por tipo. A superfície usa o trimestre seguinte à data do mock, reproduzindo o momento real de preparação do ciclo.
- A quantidade sugerida não impõe o pedido. A superintendência pode ajustar manualmente cada sala; o ajuste guarda autor e data e entra na trilha de auditoria. A secretaria acompanha o pedido, mas não edita nem envia sem `ebd:gerir`.
- Enviar o pedido congela composição, matrículas consideradas e quantidades. Matrícula posterior, criação de nova sala ou dissolução depois do envio não reescrevem retroativamente o pedido — correção importante para que o registro represente o que de fato foi pedido, não uma projeção mutante.
- Domingo de recesso virou configuração da superintendência por igreja local, com motivo e validação de domingo. A data não pode duplicar recesso nem ser marcada depois de já existir chamada na unidade; remoção também é auditada.
- Recesso não é falta nem presença: a chamada fica bloqueada na data, a grade alunos × domingos mostra `R`, e a sequência de faltas consecutivas atravessa o recesso sem zerar nem aumentar por causa dele. O fixture passou a demonstrar 01/11 como recesso e a validação browser confirmou o bloqueio em 06/12 após configuração manual.
- Simplificações conscientes deste recorte: não há integração com CPAD/fornecedor, evento de finalização de trimestre, escala interna de professores nem materiais compartilhados; o tipo de revista é escolhido na criação da sala, sem superfície de edição posterior; o aviso prévio de recesso à igreja ainda não foi modelado; o trimestre exibido é o seguinte ao relógio do mock, sem seletor de ciclos.
- Validação: `npm run verify` verde em `projects/admin` (89 testes unitários); dois e2e novos cobrindo ajuste/envio do pedido e recesso na consolidação/chamada; validação browser manual confirmou pedido com ajuste manual de 5 para 7, envio bloqueado/congelado, configuração de recesso, bloqueio da chamada e célula `R` na grade de frequência.

## Atualização de implementação — recorte e fluxo semanal da liderança (2026-12-05)

- **Recorte do acolhimento conforme SPEC-F22**: a liderança departamental (líder/coordenador) deixou de ver a fila nominal de visitantes, kits e disparo de avisos — superfícies da equipe de recepção. Vê somente os encaminhamentos dirigidos aos coletivos do seu recorte, com ficha e linha do tempo, e age em aceitar/devolver/confirmar integração. O vazamento cross-departamento (líder de jovens operando encaminhamento do grupo de senhoras) e o rótulo cru `G-10` — efeito do mesmo vazamento — foram eliminados. Redirecionamento de devolvidos passou a dialog por encaminhamento, encerrando o controle de formulário compartilhado entre linhas.
- **Autoridade de avisos conforme SPEC-F09**: líder publica apenas para "Grupos específicos" do seu recorte; coordenador também para o próprio departamento (fixo, sem seletor). Comunicação institucional ampla voltou a ser exclusiva de pastor/secretaria — o mock não ensina mais que líder comunica em nome da igreja. Dois defeitos de publicação silenciosamente vazia corrigidos: grupos selecionáveis passaram a ser os da árvore da unidade de alcance (trocar a unidade limpa a seleção) e audiência "Departamento" sem departamento passou a ser validada no envio.
- **Montagem de escala — o fluxo semanal central do líder**: criação de atribuições por evento e coletivo, com candidatos ordenados por vínculo real (participantes e nomeados do coletivo primeiro, conflito de dia sinalizado) e dedupe de pessoa por evento. Toda atribuição nasce rascunho e pendente; a publicação em lote ("Publicar rascunhos") cobre o caso real de publicar a escala do culto inteira de uma vez, em vez de pessoa a pessoa.
- **Home operacional**: escalas em rascunho entram em "Exige atenção" antes das pendências de resposta — publicar é ato exclusivo de quem monta. Para a superintendência (`ebd:gerir`), pedido de revistas do trimestre seguinte pendente de envio passou a constar como pendência.
- **Correções de copy e consistência**: grupos exibem o nome do departamento (não mais o id cru); painel "Placeholder do grupo" removido; tabela de grupos com estado vazio; encerramento de participação e destituição de nomeação com confirmação explícita; situação da escala no detalhe com rótulo acentuado; data padrão dos formulários derivada do relógio do mock.
- Validação: typecheck/lint/build verdes; 88/89 testes passando — a falha remanescente (`movimento interno — conciliação preserva o par`) pertence ao trabalho de tesouraria em curso na árvore, não a este recorte. Browser como `lider:igreja` confirmou recorte do acolhimento, audiência única de avisos, montagem de escala criando rascunho real e publicação em lote esvaziando a fila de rascunhos.
- **Pendência registrada**: líder ainda não cria eventos do próprio grupo na agenda (ensaios, saídas) — `agenda:gerir` plena é pastoral/secretaria; o desenho provável é uma capability de agenda com escopo departamental, a decidir com M03.
