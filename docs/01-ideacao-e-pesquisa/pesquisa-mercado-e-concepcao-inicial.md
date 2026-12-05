# Pesquisa de mercado e concepção inicial — plataforma integrada AD Belém

> **Camada:** ideação e pesquisa · **Tipo:** pesquisa de mercado e concepção inicial · **Status:** histórico e fonte de referência

**Data da pesquisa:** 1º de dezembro de 2026.
**Projeto interno:** Koinonia. O nome interno não deve aparecer no produto destinado às igrejas e aos membros.
**Natureza:** pesquisa documental de funcionalidades e proposta de produto; não é auditoria dos fornecedores nem especificação homologada.
**Revisão de escopo em 03/12/2026:** as capacidades originalmente tratadas como fora do primeiro corte foram reinterpretadas como fora apenas **como produtos completos**; cada uma deve ter presença mínima controlada, discovery, integração ou experimento, conforme PRD §7 e concepção §§10.4–10.5.

## 1. Objetivo, problema, impacto e esforço

- **Pastorado e sede:** acompanhar a operação com informações confiáveis e responsabilidades claras.
- **Secretaria e tesouraria:** executar rotinas sem duplicar cadastro, documento e prestação de contas.
- **Lideranças e professores:** organizar grupos, encontros, ensaios e ensino com pouco trabalho administrativo.
- **Membros:** encontrar sua programação, confirmar participação e resolver solicitações pelo celular.
- **Problema a validar:** fragmentação entre igrejas, departamentos, planilhas, mensagens e sistemas existentes.
- **Impacto esperado:** menos retrabalho, informação mais confiável e maior participação nas atividades.
- **Esforço:** grande para a visão completa. Um piloto útil depende de um recorte com processos reais; a quantidade de telas não representa a maior parte do risco.

**Recomendação:** desenvolver sob medida os processos efetivamente diferenciados da AD Belém e usar integrações para capacidades genéricas. A aprovação da sede deve viabilizar a implantação em ondas; não substitui validação da rotina local.

**Restrição de arquitetura:** “sob medida” significa aderente à operação assembleiana, não hard-coded ao Belém. Estruturas, termos, modelos documentais, identidade visual e integrações específicas do ministério devem ficar isolados em configuração da instância. A hipótese de negócio pressupõe que outros ministérios independentes possam adotar instâncias próprias sem reescrever o núcleo.

## 2. Achado que altera o ponto de partida

Já existe o **ADBELEMSP**, encontrado na Google Play e na App Store. A descrição anuncia localização de igrejas, carteira digital, pedidos de transferência, cartas de recomendação e grupos. A Google Play aponta o site ad.org.br e o contato da sede; o desenvolvedor é Going2. [S01–S02]

Isso comprova uma oferta pública associada à AD Belém, mas **não comprova** adoção em todo o ministério, qualidade dos fluxos, cobertura administrativa, APIs disponíveis ou condições contratuais. Também não permite concluir que os recursos funcionem integralmente como descritos.

Consequência: tratar a concepção como possível evolução, integração ou substituição de um ambiente existente. Antes de projetar nova carteira ou transferência, observar essas rotinas no sistema atual e identificar onde realmente falham.

O site institucional lista setores e departamentos como círculo de oração, jovens, adolescentes, música, crianças, ensino e missões. Isso sustenta a relevância de hierarquia e departamentos; não define sozinho as relações entre campo, setor, sede, convenção e entidades jurídicas. [S03–S04]

Não confundir Ministério do Belém, em São Paulo, com outras organizações que utilizam “Belém” no nome.

## 3. Método e limites

O levantamento operacional de 03/12/2026 ampliou o inventário com tutoriais históricos do ERP do Belém, materiais do Setor 14, aplicações de ensino e exemplos de campos do interior. Cada registro identifica quem o publicou e o que ainda depende de demonstração. [Secretaria e sistemas existentes](operacao-ad-belem/secretaria-e-sistemas.md) · [Tesouraria e patrimônio](operacao-ad-belem/tesouraria-e-patrimonio.md)

Foram examinadas páginas e documentações públicas de **nove fornecedores**: inChurch, Eklesia, Atos6, Prover, SIGE Igrejas, Religio, Pastorear, Planning Center e ChurchTools. Também foram consultadas as fichas de ADBELEMSP e IEADC e fontes institucionais/legais.

- Recursos são **declarados pelo fornecedor**, não comprovados por testes.
- A amostra identifica padrões e referências; não mede participação de mercado.
- Ausência em uma página significa “não confirmado nesta pesquisa”, não “não existe”.
- Não foram realizadas demonstrações, entrevistas, auditorias de segurança ou testes com contas de produção.
- Preços, número de clientes e promessas de ganhos percentuais não foram usados para decidir prioridade.
- “Recorrente” no catálogo indica convergência na amostra, sem afirmar presença universal.
- “Especializado” indica presença em parte das referências ou maior profundidade operacional.
- “Adaptação” indica desenho proposto para a AD Belém; não alegação de exclusividade.
- As fichas de funcionalidades são **recomendações próprias de produto**, não reprodução dos escopos dos fornecedores.

## 4. Comparativo das referências

| Referência | Oferta pública relevante | O que aproveitar como referência | O que ainda exige verificação |
|---|---|---|---|
| inChurch | Rede de igrejas, segmentação de comunicação e gestão de eventos [S05–S06] | Publicar por denominação, regional e igreja; conectar administração à experiência do membro | Profundidade dos fluxos documentais e adequação exata à hierarquia local |
| Eklesia | Gestão, EBD, infantil, ministérios, app e convenções [S07–S09] | Amplitude de rotinas administrativas e ministeriais | Regras de transferência, acessos sensíveis e implantação na escala pretendida |
| Atos6 | Pessoas, discipulado, finanças, ensino, eventos e app [S10] | Integração entre operação e relacionamento com membros | Adaptação de grupos e estrutura a departamentos assembleianos |
| Prover | Ensino, aplicativo, multi-igreja e convenções [S11–S14] | Padronização com administração local e materiais por público | Limites de configurações, acessos e integrações |
| SIGE Igrejas | Secretaria, financeiro, patrimônio, sede e filiais [S15] | Operação cotidiana e relação Sede Setorial–igreja | Experiência móvel, escala e fluxos específicos |
| Religio | Membresia, documentos, transferências e finanças em rede [S16] | Conectar movimentação de pessoas e administração | Cobertura do aplicativo, governança e aderência real |
| Pastorear | Posicionamento voltado a AD e relatórios de movimentação de membros [S17] | Linguagem e categorias próximas ao contexto assembleiano | Regras particulares da AD Belém e cobertura ponta a ponta |
| Planning Center | Base comum de pessoas, escalas, grupos, inscrições, check-in e Church Center [S18] | Uma pessoa participa de diferentes rotinas sem recadastro; organização de voluntários | Localização brasileira, estrutura institucional e serviços disponíveis no Brasil |
| ChurchTools | Pessoas, grupos, calendários, eventos, recursos e comunicação [S19] | Compartilhar salas/equipamentos e coordenar equipes | Documentos e processos eclesiásticos brasileiros |

**Referência assembleiana adicional:** IEADC Gestão Local anuncia agendas geral, regional e local, localização de igrejas e solicitações de cartas/mudança. Portanto, a experiência hierárquica no aplicativo já tem precedentes dentro das Assembleias de Deus. [S20]

**Conclusão competitiva:** app com a marca da igreja, gestão de várias unidades e departamentos não bastam como diferenciação. A hipótese de vantagem está na aderência operacional comprovada, implantação, continuidade dos dados e qualidade de uso.

## 5. O que já é padrão e o que merece desenho próprio

| Área | Evidência na amostra | Potencial para AD Belém |
|---|---|---|
| Cadastro e relacionamento com pessoas | Eklesia, Atos6 e Planning Center [S07, S10, S18] | Muito alto; base compartilhada entre rotinas, com acessos limitados |
| Grupos e atividades ministeriais | Eklesia, Prover e ChurchTools [S08, S12, S19] | Muito alto; nomenclaturas e rotinas locais |
| Agenda, inscrições e eventos | inChurch, Eklesia e Planning Center [S06–S07, S18] | Muito alto; alcance local/setorial/ministerial |
| Ensino e frequência | Eklesia, Atos6 e Prover [S07, S10–S11] | Muito alto; EBD e cursos com fluxos próprios |
| Finanças | Eklesia, Atos6 e SIGE [S07, S10, S15] | Alto; migração sensível e dependente da operação existente |
| App e comunicação | Eklesia, Prover e Planning Center [S08, S12, S18] | Muito alto; exige utilidade semanal e conteúdo atualizado |
| Rede de igrejas | inChurch, Eklesia e Prover [S05, S09, S13] | Fundamental; não é novidade competitiva isolada |
| Documentos e movimentação eclesiástica | ADBELEMSP, Religio e Pastorear [S01, S16–S17] | Muito alto; regras devem vir da secretaria |
| Entrada e saída infantil | Eklesia e Planning Center [S07–S08, S18] | Alto; depende de segurança operacional presencial |
| Recursos físicos | ChurchTools e SIGE, em reservas ou patrimônio [S15, S19] | Útil após organizar cadastros e agenda |
| Descoberta regional de atividades | Há localização de igrejas e agendas hierárquicas nas referências [S01, S20] | Alto; combinar relevância, proximidade e permissão é uma hipótese de produto a testar |
| Trâmite específico igreja–setor–sede | Não foi comprovada aderência exata por documentação pública | Forte candidato a desenvolvimento sob medida, depois de mapear casos reais |

## 6. Desenho funcional recomendado

A hierarquia institucional deve ser configurável, mas começar com um modelo homologado. Departamentos formam outra dimensão: uma coordenação de jovens pode abranger várias igrejas sem se tornar proprietária de todos os dados delas.

Separar conceitualmente:

- **Pessoa:** identidade básica, sem duplicar em cada turma ou grupo.
- **Usuário:** credencial de acesso; nem toda pessoa cadastrada precisa de login.
- **Vínculo eclesiástico:** igreja e período; regras de membresia próprias.
- **Participação:** grupos, turmas, eventos e equipes; pode haver várias.
- **Função:** dirigente, professor, regente ou outra nomeação.
- **Permissão:** quais operações a pessoa pode executar e em qual escopo.
- **Unidade e entidade jurídica:** não presumir correspondência de um para um.

O compartilhamento entre unidades deve acontecer por operações autorizadas e consultas específicas. Um cadastro lógico integrado não significa uma ficha pessoal aberta a todo o ministério.

No contexto das Assembleias de Deus, ministérios como Belém, Santo Amaro, Madureira e Vitória em Cristo são organizações independentes, com liderança e regras próprias. Portanto, um ministério não deve ser modelado como simples igreja de outro. O piloto do Belém deve ter uma instância raiz própria; futuros ministérios podem receber instâncias separadas e pacotes de configuração específicos.

| Experiência | Conteúdo prioritário |
|---|---|
| Sede | Cobertura de implantação, unidades, comunicados gerais e indicadores agregados autorizados |
| Setor/campo | Pendências das unidades, agenda conjunta e coordenação por departamento |
| Igreja local | Secretaria, cadastro, documentos, agenda, grupos e posteriormente tesouraria |
| Líder/professor | Apenas seus grupos, turmas, escalas, presenças e comunicados |
| Membro | Próximos compromissos, avisos, meus grupos, escalas, solicitações e perfil |
| Visitante | Igrejas, horários, eventos públicos e informações de contato sem login obrigatório |

**App sugerido:** Início / Agenda / Meus grupos / Serviços / Perfil. Uma mesma identidade institucional, com contexto local claro. A marca exibida é da AD Belém ou da unidade conforme aprovação; personalização controlada, sem criar um aplicativo diferente por igreja como padrão.

**Exemplo de descoberta regional:** um membro vê um congresso público de jovens em outra igreja próxima, filtra por data e público, consulta rota e inscrição. Uma reunião interna de obreiros da mesma igreja permanece invisível. Proximidade nunca substitui autorização.

## 7. Catálogo de 37 funcionalidades

**P0:** necessário para o recorte inicial proposto. **P1:** próxima onda ou módulo a selecionar pela dor validada. **P2:** evolução.
**P/M/G:** esforço relativo da primeira versão útil, incluindo integração, permissões, validação e operação; não são prazos nem devem ser somados linearmente.
A seleção P0 ainda depende do diagnóstico do sistema atual. “MVP” em cada ficha é o mínimo útil daquela funcionalidade, não obrigação de construir todas no primeiro lançamento.

### F01 — Estrutura de igrejas, setores e campos

Organiza unidades e suas relações administrativas.

- **Quem usa e quando:** Sede e secretaria, ao implantar ou reorganizar unidades.
- **Dor e métrica:** Evitar cadastros e relatórios com escopos inconsistentes; medir unidades com estrutura validada.
- **MVP da funcionalidade:** Árvore de unidades, códigos estáveis, responsáveis e situação.
- **Depois:** Reorganizações com vigência e estruturas paralelas regionais.
- **Dependências:** Organograma homologado; cadastro institucional.
- **Risco e mitigação:** Não presumir que campo e setor sejam equivalentes nem que convenção seja sede; validar cada vínculo.
- **Esforço / prioridade / classificação:** G / P0 / Adaptação central.

### F02 — Papéis e acessos por escopo

Combina função, unidade e departamento para limitar cada ação.

- **Quem usa e quando:** Todos, em cada acesso; sede ao delegar responsabilidades.
- **Dor e métrica:** Evitar acessos excessivos; medir revisões de acesso concluídas e incidentes.
- **MVP da funcionalidade:** Papéis prontos: secretaria, dirigente, tesouraria, líder, professor e membro; escopos explícitos.
- **Depois:** Delegação temporária e poucas exceções aprovadas.
- **Dependências:** 01; identidade de usuários; responsáveis por autorizar.
- **Risco e mitigação:** Cargo superior não dá acesso automático a aconselhamento ou doações individuais; testar isolamento entre igrejas.
- **Esforço / prioridade / classificação:** G / P0 / Fundação.

### F03 — Membros, congregados, visitantes e famílias

Mantém cadastros relacionados sem obrigar todos a terem conta no app.

- **Quem usa e quando:** Secretaria na recepção e atualização; membro ao revisar seus dados.
- **Dor e métrica:** Reduzir duplicidade e redigitação; medir duplicados e tempo de atualização.
- **MVP da funcionalidade:** Dados mínimos, contatos, vínculo com igreja, responsáveis legais, importação e revisão assistida.
- **Depois:** Regras adicionais de deduplicação e autocadastro mais amplo.
- **Dependências:** 01–02; critérios de categorias e qualidade dos dados.
- **Risco e mitigação:** Família não equivale a permissão de acesso; não obrigar CPF nem usar telefone compartilhado como identidade única.
- **Esforço / prioridade / classificação:** G / P0 / Recorrente.

### F04 — Rol e histórico de movimentações

Registra entradas e saídas da membresia com data e motivo padronizado.

- **Quem usa e quando:** Secretaria em admissões, batismos, transferências e fechamento estatístico.
- **Dor e métrica:** Eliminar reconstrução manual do rol; medir divergência entre saldo inicial, entradas, saídas e saldo final.
- **MVP da funcionalidade:** Movimentações auditáveis; correções rastreáveis; categorias homologadas.
- **Depois:** Histórico ministerial mais amplo e regras de relatórios externos.
- **Dependências:** 03; definição de quem conta como membro e quando.
- **Risco e mitigação:** Presença, participação em grupo e matrícula não alteram automaticamente a condição eclesiástica; motivos delicados ficam restritos.
- **Esforço / prioridade / classificação:** M / P1 / Especializado.

### F05 — Aniversários e datas comemorativas

Gera lembretes e listas de celebração com visibilidade escolhida.

- **Quem usa e quando:** Secretaria e líderes semanalmente; membro quando aceitar aparecer.
- **Dor e métrica:** Evitar esquecimento sem trabalho manual; medir uso das listas e preferências respeitadas.
- **MVP da funcionalidade:** Lista mensal por igreja/grupo e exportação; divulgação opcional de dia e mês.
- **Depois:** Mensagens programadas e aniversários de casamento.
- **Dependências:** 03; preferência de publicação.
- **Risco e mitigação:** Não expor ano de nascimento, telefone ou aniversário infantil publicamente por padrão; não disparar mensagens sem configuração.
- **Esforço / prioridade / classificação:** P / P1 / Recorrente.

### F06 — Documentos e certificados padronizados

Emite documentos a partir de modelos aprovados pela secretaria.

- **Quem usa e quando:** Secretaria em cartas, batismo, apresentação de crianças e declarações.
- **Dor e métrica:** Reduzir erros e tempo de emissão; medir tempo e reemissões.
- **MVP da funcionalidade:** Dois ou três modelos validados, PDF, numeração e histórico.
- **Depois:** Modelos adicionais e integração de assinatura eletrônica conforme exigência.
- **Dependências:** 03–04; modelos reais; autoridade emissora.
- **Risco e mitigação:** PDF não equivale a assinatura aceita; restringir consulta de autenticidade e impedir versões obsoletas.
- **Esforço / prioridade / classificação:** M / P0 recortado / Especializado.

### F07 — Transferência entre igrejas

Acompanha solicitação, análise e recebimento de uma mudança de vínculo.

- **Quem usa e quando:** Secretarias de origem e destino; setor nas etapas realmente exigidas.
- **Dor e métrica:** Evitar perda de documentos e dupla contagem; medir prazo e pendências.
- **MVP da funcionalidade:** Fluxo fixo homologado, estados, responsáveis, comprovante e confirmação de recebimento.
- **Depois:** Transferências externas e exceções após validar regras.
- **Dependências:** 01–04 e 06; integração ou migração do cadastro existente.
- **Risco e mitigação:** Não copiar notas pastorais; não fundir homônimos automaticamente; definir a data exata de mudança do vínculo.
- **Esforço / prioridade / classificação:** G / P0 se houver lacuna / Adaptação central.

### F08 — Central de solicitações à secretaria

Permite pedir documentos e correções e acompanhar o andamento.

- **Quem usa e quando:** Membro ao solicitar; secretaria diariamente.
- **Dor e métrica:** Reduzir perguntas repetidas no WhatsApp; medir prazo e pedidos reabertos.
- **MVP da funcionalidade:** Tipos limitados, protocolo, responsável, status e atendimento presencial assistido.
- **Depois:** Prazos por tipo, distribuição e integrações.
- **Dependências:** 02–03 e 06; rotina de atendimento.
- **Risco e mitigação:** Não abrir um canal sem responsável; expor ao solicitante somente informações pertinentes ao pedido.
- **Esforço / prioridade / classificação:** M / P1 / Especializado.

### F09 — Departamentos e grupos

Organiza participantes e lideranças de senhoras, jovens, adolescentes, música e outros grupos.

- **Quem usa e quando:** Líderes semanalmente; coordenação setorial em atividades conjuntas.
- **Dor e métrica:** Eliminar listas paralelas; medir grupos com lista e responsável atualizados.
- **MVP da funcionalidade:** Tipos padronizados, nomes locais, líderes, participantes e avisos vinculados.
- **Depois:** Coordenação de grupos interigrejas e histórico de funções.
- **Dependências:** 01–03; taxonomia ministerial validada.
- **Risco e mitigação:** Não transformar cada departamento em um produto separado; permitir múltiplos grupos por pessoa sem duplicar cadastro.
- **Esforço / prioridade / classificação:** M / P0 / Recorrente.

### F10 — Escalas de serviço e ensaios

Organiza tarefas, confirmações e horários de equipes e conjuntos.

- **Quem usa e quando:** Líderes, regentes, músicos, recepção e voluntários antes dos encontros.
- **Dor e métrica:** Reduzir faltas e conflitos; medir escalas confirmadas e substituições de última hora.
- **MVP da funcionalidade:** Escala manual, função, confirmação/recusa, ensaio e alerta de conflito de horário.
- **Depois:** Trocas aprovadas, rodízios quando aplicáveis à equipe/função e distribuição automática.
- **Dependências:** 09; agenda; vínculo de participantes.
- **Risco e mitigação:** Líder não deve visualizar agenda privada de outro grupo; alertar indisponibilidade sem revelar sua causa.
- **Esforço / prioridade / classificação:** M / P0 recortado / Recorrente.

### F11 — EBD

Gerencia turmas, professores, alunos e chamadas da Escola Bíblica Dominical.

- **Quem usa e quando:** Superintendência e professores aos domingos e no fechamento mensal.
- **Dor e métrica:** Reduzir chamada e relatório manual; medir turmas com presença lançada e tempo de fechamento.
- **MVP da funcionalidade:** Classes, matrícula, responsáveis, calendário trimestral, chamada e relatório por igreja.
- **Depois:** Demanda de revistas, relatórios setoriais, materiais e avaliações quando adotadas.
- **Dependências:** 03 e 09; categorias etárias e rotina reais.
- **Risco e mitigação:** Não medir espiritualidade pela frequência; não distribuir revistas ou conteúdos protegidos sem autorização.
- **Esforço / prioridade / classificação:** M / P1 / Recorrente.

### F12 — EBF e proteção na entrada e saída infantil

Organiza inscrições, turmas e entrega de crianças a responsáveis autorizados.

- **Quem usa e quando:** Coordenação infantil e recepção durante EBF e atividades infantis.
- **Dor e métrica:** Reduzir filas e entregas incorretas; medir tempo de entrada e exceções de retirada.
- **MVP da funcionalidade:** Cadastro do responsável, autorização de retirada, lista de turma, check-in/out e procedimento de contingência.
- **Depois:** Etiquetas, pré-check-in, oficinas e integração de equipamentos.
- **Dependências:** 03, 02, eventos e processo presencial treinado.
- **Risco e mitigação:** Um QR isolado não prova autorização; dados de saúde mínimos, acesso restrito e protocolo para divergências.
- **Esforço / prioridade / classificação:** G / P1 condicionado / Especializado.

### F13 — Preparação para batismo, discipulado e EBO

Acompanha inscrições e etapas de forma adequada a cada modalidade de ensino.

- **Quem usa e quando:** Professores, secretaria e pastores ao formar turmas e preparar cerimônias.
- **Dor e métrica:** Evitar listas e pré-requisitos perdidos; medir inscrições completas e pendências resolvidas.
- **MVP da funcionalidade:** Turmas, encontros, presença e validação humana de conclusão.
- **Depois:** Cursos adicionais, certificados e materiais aprovados.
- **Dependências:** 03, 06 e base de ensino; critérios institucionais.
- **Risco e mitigação:** Conclusão de curso não autoriza automaticamente batismo ou função; decisão eclesiástica continua com a liderança.
- **Esforço / prioridade / classificação:** M / P1 / Recorrente.

### F14 — Agenda integrada de cultos e atividades

Reúne programações locais, setoriais e ministeriais com origem e público explícitos.

- **Quem usa e quando:** Membros diariamente; secretarias e líderes no planejamento.
- **Dor e métrica:** Reduzir desencontros; medir eventos atualizados e conflitos resolvidos.
- **MVP da funcionalidade:** Concepção inicial de agenda por unidade com recorrência, cancelamento e publicação por escopo. O recorte vigente foi expandido na [concepção consolidada](../02-produto/concepcao-funcional-consolidada.md) e na [SPEC-F14](../03-especificacoes/funcionais/spec-f14-programacao-cultos-e-agenda-local.md).
- **Depois:** Reservas de recursos e planejamento anual conjunto.
- **Dependências:** 01, 02 e 09; editores por unidade.
- **Risco e mitigação:** Evento geral deve ser publicado uma vez e referenciado localmente; evitar cópias divergentes.
- **Esforço / prioridade / classificação:** M / P0 / Recorrente.

### F15 — Eventos e igrejas próximos

Mostra programações autorizadas para descoberta por bairro, setor ou distância.

- **Quem usa e quando:** Membros e visitantes ao procurar culto, congresso ou atividade próxima.
- **Dor e métrica:** Facilitar participação entre igrejas; medir visualizações que geram rotas ou inscrições.
- **MVP da funcionalidade:** Lista por bairro/setor/data/tema; endereço validado; localização opcional.
- **Depois:** Mapa, raio de distância e seguir igrejas/departamentos.
- **Dependências:** 14; endereços geocodificados quando necessário; visibilidade.
- **Risco e mitigação:** Estar próximo não dá direito de ver evento restrito; não usar rastreamento contínuo nem mostrar endereço residencial privado.
- **Esforço / prioridade / classificação:** M / P0 em lista / Adaptação central.

### F16 — Congressos, retiros e inscrições

Controla vagas e participantes de eventos locais ou conjuntos.

- **Quem usa e quando:** Organização e membros durante inscrição e recepção.
- **Dor e métrica:** Reduzir planilhas e lotação excedida; medir inscrições concluídas e tempo de check-in.
- **MVP da funcionalidade:** Inscrição gratuita, limite de vagas, lista, confirmação e presença.
- **Depois:** Pagamentos, lotes, lista de espera, cancelamentos e certificados.
- **Dependências:** 03 e 14; políticas de inscrições; provedor quando houver cobrança.
- **Risco e mitigação:** Inscrição de visitante não o torna membro; pagamentos exigem conciliação e regras claras de devolução.
- **Esforço / prioridade / classificação:** M / P1 / Recorrente.

### F17 — Caravanas e delegações

Organiza a participação coletiva de igrejas em eventos maiores.

- **Quem usa e quando:** Líderes de jovens, senhoras e secretaria em congressos e viagens.
- **Dor e métrica:** Reduzir listas desencontradas; medir ocupação e participantes confirmados.
- **MVP da funcionalidade:** Responsável, ponto de saída, lista por veículo e confirmação.
- **Depois:** Hospedagem, parcelas, autorizações e vagas por igreja.
- **Dependências:** 16; responsáveis legais quando aplicável.
- **Risco e mitigação:** Listas com menores e contatos não são públicas; manter cópia operacional com acesso controlado.
- **Esforço / prioridade / classificação:** M / P2 / Adaptação.

### F18 — Avisos segmentados e circulares

Distribui comunicados por igreja, setor, departamento e função.

- **Quem usa e quando:** Sede, secretarias e líderes ao avisar ou convocar.
- **Dor e métrica:** Reduzir informação perdida e excesso de mensagens; medir confirmação explícita de ciência quando necessária.
- **MVP da funcionalidade:** Publicação segmentada, validade, caixa de avisos e link compartilhável no WhatsApp.
- **Depois:** Push, resumos, e-mail e WhatsApp oficial integrado.
- **Dependências:** 01, 02, 09; responsáveis editoriais.
- **Risco e mitigação:** Entrega e abertura não provam leitura; evitar duplicidade de avisos e informação sensível na tela bloqueada.
- **Esforço / prioridade / classificação:** M / P0 / Recorrente.

### F19 — Aplicativo do membro com identidade institucional

Oferece uma experiência simples com conteúdo e serviços relevantes para cada pessoa.

- **Quem usa e quando:** Membros e visitantes durante a semana.
- **Dor e métrica:** Criar utilidade recorrente; medir uso semanal em ações úteis e conclusão de tarefas.
- **MVP da funcionalidade:** Início, agenda, meus grupos/escalas e perfil; área pública; acesso web pelo celular.
- **Depois:** Publicação nativa nas lojas, notificações avançadas e serviços adicionais.
- **Dependências:** 03, 09, 10, 14 e 18; identidade visual aprovada; decisão sobre app existente.
- **Risco e mitigação:** Não exigir instalação para ver eventos públicos; não prometer mesma capacidade offline/push em todos os dispositivos.
- **Esforço / prioridade / classificação:** G / P0 recortado / Recorrente.

### F20 — Transmissões, notícias e materiais

Centraliza links oficiais, conteúdos e avisos institucionais.

- **Quem usa e quando:** Membros ao acompanhar cultos e líderes ao compartilhar conteúdo.
- **Dor e métrica:** Evitar links dispersos; medir acessos úteis e conteúdos desatualizados.
- **MVP da funcionalidade:** Links ou incorporação de transmissão existente; notícias e materiais autorizados.
- **Depois:** Catálogo de pregações, rádio, trilhas e busca.
- **Dependências:** 18–19; canais oficiais; responsável editorial.
- **Risco e mitigação:** Não criar infraestrutura própria de vídeo no início; verificar permissão de uso de músicas, imagens e materiais.
- **Esforço / prioridade / classificação:** P / P1 / Recorrente.

### F21 — Pedidos de oração e agendamento pastoral

Encaminha pedidos reservados a responsáveis definidos.

- **Quem usa e quando:** Membro ao pedir apoio; pastor/intercessor ao atender.
- **Dor e métrica:** Evitar pedidos esquecidos; medir tempo até acolhimento e encaminhamento.
- **MVP da funcionalidade:** Pedido, público escolhido, responsável e status; registro mínimo de agenda.
- **Depois:** Lembretes e encaminhamento formal entre responsáveis.
- **Dependências:** 02 e 19; equipe com disponibilidade real.
- **Risco e mitigação:** Não criar prontuário pastoral amplo; pedidos privados não sobem na hierarquia por padrão nem aparecem em notificações.
- **Esforço / prioridade / classificação:** M / P2 / Recorrente.

### F22 — Acolhimento, visitas e novos participantes

Organiza contato e acompanhamento consentido de visitantes e pessoas que pedem visita.

- **Quem usa e quando:** Recepção e equipe pastoral após cultos ou solicitação.
- **Dor e métrica:** Evitar perda de contato; medir solicitações acolhidas dentro do prazo combinado.
- **MVP da funcionalidade:** Contato mínimo, interesse, responsável, tarefa e conclusão.
- **Depois:** Percursos de integração e lembretes de acompanhamento.
- **Dependências:** 03 e 02; autorização e rotina de contato.
- **Risco e mitigação:** Não marcar ausência como afastamento espiritual; não produzir pontuação de fé ou deduzir situação familiar.
- **Esforço / prioridade / classificação:** M / P2 / Recorrente.

### F23 — Tesouraria operacional

Registra entradas, saídas, comprovantes e fechamento por unidade.

- **Quem usa e quando:** Tesoureiro diariamente; dirigente no fechamento.
- **Dor e métrica:** Reduzir retrabalho e divergência; medir tempo de fechamento e lançamentos sem comprovante.
- **MVP da funcionalidade:** Contas, categorias aprovadas, entradas/saídas, anexos, revisão e exportação.
- **Depois:** Conciliação OFX/API, orçamento e integração contábil.
- **Dependências:** 01–02; plano de contas; definição de contas e entidades jurídicas.
- **Risco e mitigação:** Não apresentar como substituto de contabilidade; não substituir operação existente antes de validar saldos e fechamento.
- **Esforço / prioridade / classificação:** G / P1 após diagnóstico / Recorrente.

### F24 — Contribuições digitais

Facilita ofertas e contribuições destinadas à igreja ou campanha correta.

- **Quem usa e quando:** Membro ao contribuir; tesouraria ao conferir recebimentos.
- **Dor e métrica:** Reduzir erro de destinatário e conciliação manual; medir pagamentos confirmados e divergências.
- **MVP da funcionalidade:** Dados institucionais verificados e acesso a meio de pagamento existente.
- **Depois:** Checkout integrado, recorrência, recibos e histórico individual reservado.
- **Dependências:** 23; conta beneficiária verificada; provedor e regras de conciliação.
- **Risco e mitigação:** Mostrar QR não comprova recebimento; não expor valores ao líder de grupo nem criar ranking de doadores.
- **Esforço / prioridade / classificação:** M / P2 / Recorrente.

### F25 — Repasses e prestação de contas eclesiástica

Controla obrigações entre igrejas, setores e sede conforme regras reais.

- **Quem usa e quando:** Tesourarias nos fechamentos periódicos.
- **Dor e métrica:** Evitar diferenças entre devido, pago e recebido; medir pendências e prazo de conferência.
- **MVP da funcionalidade:** Regra homologada, base de cálculo, competência, valor esperado, comprovante e conferência.
- **Depois:** Regras com vigência, ajustes e integração bancária.
- **Dependências:** 23; acordo institucional; entidades e beneficiários.
- **Risco e mitigação:** Não presumir percentuais de exemplo do mercado; evitar dupla contagem de transferências no consolidado.
- **Esforço / prioridade / classificação:** G / P2 / Especializado.

### F26 — Relatórios gerenciais e estatísticos por nível

Consolida dados úteis preservando a qualidade e o escopo de acesso.

- **Quem usa e quando:** Dirigentes, setores e sede nos acompanhamentos mensais.
- **Dor e métrica:** Evitar relatórios manuais contraditórios; medir completude e tempo de preparação.
- **MVP da funcionalidade:** Cadastro por unidade, cobertura de uso, eventos e pendências; indicação da data da atualização.
- **Depois:** Rol, EBD e finanças consolidados conforme módulos adotados.
- **Dependências:** 01–04; regras de agregação; módulos de origem.
- **Risco e mitigação:** Mostrar quando dados estão incompletos; impedir dupla contagem e ocultar grupos pequenos com risco de reidentificação.
- **Esforço / prioridade / classificação:** M / P0 básico / Recorrente.

### F27 — Salas, veículos e equipamentos compartilhados

Evita reservas simultâneas de recursos da igreja.

- **Quem usa e quando:** Secretaria e líderes ao planejar aulas, ensaios e viagens.
- **Dor e métrica:** Reduzir conflitos de reserva; medir ocorrências e utilização.
- **MVP da funcionalidade:** Recurso, local, responsável, reserva e aprovação simples.
- **Depois:** Manutenção, empréstimos entre igrejas e disponibilidade avançada.
- **Dependências:** 14; inventário mínimo e responsáveis.
- **Risco e mitigação:** Não prometer recurso de outra igreja sem aprovação; registrar cancelamentos.
- **Esforço / prioridade / classificação:** M / P2 / Especializado.

### F28 — Patrimônio e manutenção

Controla bens, localização e necessidades de manutenção.

- **Quem usa e quando:** Administração no inventário e na manutenção.
- **Dor e métrica:** Reduzir perda de informação sobre bens; medir inventário atualizado e chamados resolvidos.
- **MVP da funcionalidade:** Cadastro, identificação, localização, responsável e manutenção pendente.
- **Depois:** Etiquetas, movimentação, depreciação e integração contábil.
- **Dependências:** 01–02; inventário inicial.
- **Risco e mitigação:** Inventário inicial é trabalho operacional relevante; distinguir valor contábil de valor estimado.
- **Esforço / prioridade / classificação:** M / P2 / Especializado.

### F29 — Missões e assistência social

Acompanha projetos, campanhas e atendimentos com registros proporcionais à necessidade.

- **Quem usa e quando:** Departamentos de missões e ação social nas atividades periódicas.
- **Dor e métrica:** Organizar compromissos e recursos; medir entregas e prestação de contas por projeto.
- **MVP da funcionalidade:** Projetos, responsáveis, calendário e totais de atendimento; registros individuais só quando indispensáveis.
- **Depois:** Estoques de cestas, compromissos missionários e relatórios específicos.
- **Dependências:** 09, 14 e eventualmente 23; regras de acesso próprias.
- **Risco e mitigação:** Não divulgar beneficiários nem situações de vulnerabilidade; evitar cadastro social excessivo.
- **Esforço / prioridade / classificação:** M / P2 / Adaptação.

### F30 — Obreiros, funções e nomeações

Registra funções eclesiásticas e designações com período e autoridade competente.

- **Quem usa e quando:** Secretaria e liderança em nomeações e mudanças de dirigente.
- **Dor e métrica:** Evitar listas desatualizadas; medir funções com vigência e responsável válidos.
- **MVP da funcionalidade:** Pessoa, função, unidade, vigência e registro de aprovação.
- **Depois:** Credenciais, cursos exigidos e processos de avaliação homologados.
- **Dependências:** 03 e 02; regimento e responsáveis.
- **Risco e mitigação:** Função eclesiástica e permissão de software são dimensões diferentes; desligamentos revogam acesso conforme política.
- **Esforço / prioridade / classificação:** M / P1 / Especializado.

### F31 — Atas, circulares e acervo administrativo

Organiza documentos institucionais com versão e acesso por função.

- **Quem usa e quando:** Secretarias e líderes em reuniões e consultas.
- **Dor e métrica:** Evitar uso de documento antigo; medir documentos com versão e proprietário definidos.
- **MVP da funcionalidade:** Pastas por unidade/tipo, versão aprovada, busca e acesso restrito.
- **Depois:** Assinaturas, pautas, deliberações e retenção automatizada.
- **Dependências:** 02; política documental e responsáveis.
- **Risco e mitigação:** Atas podem conter dados sensíveis; não publicar integralmente para todos os membros.
- **Esforço / prioridade / classificação:** M / P2 / Especializado.

### F32 — Carteira de membro digital

Exibe identificação institucional e validação limitada de autenticidade.

- **Quem usa e quando:** Membro ao se identificar; secretaria ao emitir ou revogar.
- **Dor e métrica:** Reduzir reemissão manual; medir carteiras válidas e solicitações resolvidas.
- **MVP da funcionalidade:** Dados mínimos, validade e revogação, preferindo integração ao recurso existente.
- **Depois:** Impressão e credenciais de funções específicas.
- **Dependências:** 03–04; padrão institucional; integração disponível.
- **Risco e mitigação:** QR público não abre ficha pessoal; carteira vencida deve ser claramente identificada; evitar reconstruir o que já atende.
- **Esforço / prioridade / classificação:** M / P1 se houver lacuna / Especializado.

### F33 — Importação e implantação assistida

Converte cadastros existentes em dados utilizáveis sem exigir trabalho duplicado contínuo.

- **Quem usa e quando:** Secretaria e equipe de implantação no início de cada onda.
- **Dor e métrica:** Reduzir tempo para operar; medir erros de importação e tempo até primeira rotina concluída.
- **MVP da funcionalidade:** Modelo CSV, prévia, validação, duplicados candidatos e conferência de amostra.
- **Depois:** Conectores e migração de históricos conforme necessidade.
- **Dependências:** 01–03; amostra autorizada da origem; mapeamento de campos.
- **Risco e mitigação:** Exportação e APIs existentes são desconhecidas; não presumir acesso ao fornecedor; definir sistema mestre de cada dado.
- **Esforço / prioridade / classificação:** G / P0 / Fundação.

### F34 — Auditoria, privacidade e continuidade

Protege dados e permite explicar alterações e recuperar a operação.

- **Quem usa e quando:** Administradores autorizados continuamente; responsáveis por privacidade em solicitações.
- **Dor e métrica:** Preservar confiança; medir restauração testada, acessos revisados e tratamento de solicitações.
- **MVP da funcionalidade:** Logs sem conteúdo sensível desnecessário, acessos mínimos, backups com teste, política de retenção e exportação.
- **Depois:** Monitoramento avançado, revisões automáticas e fluxos de direitos mais completos.
- **Dependências:** Todos os módulos; finalidade/base legal por tratamento e responsabilidades.
- **Risco e mitigação:** Filiação religiosa é sensível; consentimento genérico não resolve tudo; avaliar dados infantis conforme melhor interesse.
- **Esforço / prioridade / classificação:** G / P0 / Fundação.

### F35 — Operação leve e tolerante à conexão ruim

Permite consultar informações e preservar trabalho sem criar conflitos invisíveis.

- **Quem usa e quando:** Secretaria, professores e membros em celulares simples ou internet instável.
- **Dor e métrica:** Reduzir abandono e perda de formulário; medir falhas e operações pendentes.
- **MVP da funcionalidade:** Páginas leves, rascunho seguro, tentativas explícitas e cache de conteúdo público.
- **Depois:** Chamada com sincronização controlada e cache autenticado cuidadosamente limitado.
- **Dependências:** UX, identidade e estados claros; política de dispositivos.
- **Risco e mitigação:** Não prometer todo o sistema offline; tesouraria e retirada infantil exigem consistência e contingência específica.
- **Esforço / prioridade / classificação:** M / P0 básico / Fundação.

### F36 — Onboarding, treinamento e suporte

Ajuda voluntários a concluir tarefas e indica quem resolve cada dúvida.

- **Quem usa e quando:** Secretarias, líderes e campeão local na adoção e troca de voluntários.
- **Dor e métrica:** Reduzir dependência da equipe técnica; medir tarefas concluídas sem ajuda e chamados recorrentes.
- **MVP da funcionalidade:** Checklist por papel, vídeos curtos, ajuda contextual e canal de suporte com responsável.
- **Depois:** Base de conhecimento e acompanhamento de implantação por setor.
- **Dependências:** Papéis, processos estabilizados e equipe de suporte.
- **Risco e mitigação:** Não deixar homologação depender apenas de usuários experientes; testar com voluntários com pouca familiaridade digital.
- **Esforço / prioridade / classificação:** M / P0 / Fundação.

### F37 — Assinaturas do SaaS e repasses comerciais

Controla contratos e participação recorrente do canal separadamente do dinheiro da igreja.

- **Quem usa e quando:** Operação do SaaS e contratante em cada competência.
- **Dor e métrica:** Evitar diferenças de cobrança e comissão; medir divergências entre recebido, devido e repassado.
- **MVP da funcionalidade:** Contratante, unidades cobertas, valor, regra com vigência e extrato conferido.
- **Depois:** Cobrança automática e divisão de pagamentos quando justificadas.
- **Dependências:** Contrato e beneficiários aprovados; meio de cobrança.
- **Risco e mitigação:** Não misturar comissão comercial com dízimos ou repasse eclesiástico; acesso reservado e termos transparentes.
- **Esforço / prioridade / classificação:** M / P1; controle manual no piloto / Operação comercial.

## 8. Três caminhos para iniciar

| Caminho | Benefício | Limitação | Indicação |
|---|---|---|---|
| Substituir toda a operação imediatamente | Controle integral do produto | Migração ampla, risco financeiro e muitas dependências antes de provar uso | Não recomendado para o primeiro piloto |
| Criar primeiro apenas o app e a comunicação | Valor visível e escopo menor | Pode repetir o ADBELEMSP e manter trabalho duplicado na administração | Útil somente se houver lacuna clara e dados integrados |
| Construir um núcleo integrado e ampliar por módulos | Prova valor administrativo e para o membro com risco limitado | Exige escolher o sistema mestre e integrar ou migrar um recorte | **Recomendado** |

A recomendação não pressupõe API no fornecedor atual. Sem API, avaliar exportação autorizada e migração pontual do domínio escolhido. Não prometer sincronização automática com uma planilha nem manter dois cadastros mestres em paralelo indefinidamente.

## 9. MVP fechado proposto

**Hipótese de partida:** um setor, sua secretaria e 3–5 igrejas de perfis diferentes; participação da sede no patrocínio e homologação.

### Núcleo obrigatório

1. Unidades e permissões por escopo.
2. Cadastro mínimo com importação/conferência.
3. Departamentos, líderes e participantes.
4. Agenda por unidade e alcance, com eventos próximos em lista.
5. Avisos segmentados.
6. Escala simples de um ou dois grupos, com confirmação.
7. Experiência web móvel do membro com marca institucional.
8. Auditoria, recuperação de dados, ajuda e treinamento.
9. Trilha mínima controlada de capacidades adjacentes — notificações/WhatsApp, mídia por integração, offline essencial, pagamentos em sandbox, referências bíblicas licenciadas, interação contextual e experimento de IA — para gerar evidência sem ampliar o compromisso operacional.

### Uma rotina administrativa ponta a ponta

Selecionar **um** fluxo de alto volume e dor comprovada: documento/transferência, EBD ou relatório periódico. A proposta inicial é documento/transferência **somente se** o que existe hoje não atender; se já atender bem, integrar e escolher outra dor.

Limitar documentos a poucos modelos e aprovações fixas. Não criar editor universal de processos.

### Fora desse primeiro corte como produto completo

Tesouraria completa, conciliação bancária, repasses eclesiásticos automatizados, entrada/saída infantil, aconselhamento detalhado, chat geral, rede social aberta, marketplace público, Bíblia/Harpa próprias, IA pastoral decisória, transmissão própria, contabilidade completa, motor automático de escalas e sincronização offline generalizada.

Essas exclusões limitam profundidade, risco e compromisso operacional; não significam ignorar as capacidades. Cada uma deve entrar por integração, discovery, protótipo ou fatia mínima controlada quando houver hipótese verificável — por exemplo WhatsApp transacional em sandbox/fallback, transmissão incorporada de provedor existente, offline essencial de uma jornada, sandbox de pagamento/exportação contábil, deep links bíblicos licenciados, interação contextual moderada e IA assistiva com dados fictícios e revisão humana.

EBD pode substituir o fluxo administrativo selecionado se for a melhor porta de entrada. EBF com retirada infantil só entra após processo presencial treinado e contingência ensaiada.

## 10. Evolução em ondas

| Etapa | Objetivo | Entregas e critério de avanço |
|---|---|---|
| Descoberta e patrocínio | Conhecer o ambiente existente e autorizar piloto | Dono institucional, responsáveis operacionais, mapa de sistemas e amostra de processos |
| Piloto local | Demonstrar uso real e reduzir uma dor | 3–5 igrejas, rotina semanal e comparação com linha de base |
| Validação setorial | Provar coordenação entre unidades | Secretaria do setor e departamentos usando agenda/relatórios sem recadastro |
| Padronização | Tornar implantação repetível | Modelo de importação, papéis, treinamento, suporte e critérios de homologação |
| Replicação | Testar diferenças organizacionais | Segundo setor/campo com contexto diferente e ajustes controlados |
| Expansão capital e ministério | Aumentar cobertura sem perder operação | Ondas limitadas pela capacidade de migração, treinamento e suporte |

Homologação deve avaliar regras, segurança e uso por voluntários comuns. A aprovação de uma liderança é necessária para o rollout, mas não demonstra sozinha prontidão de todas as unidades.

**Janela sugerida de observação do piloto:** 6–8 semanas de uso após disponibilizar o recorte, não estimativa do tempo de desenvolvimento.

### Métricas propostas, a calibrar antes do piloto

- Pelo menos 80% das igrejas piloto executam a rotina escolhida semanalmente por quatro semanas.
- Redução de pelo menos 30% no tempo mediano da tarefa administrativa selecionada.
- Pelo menos 90% dos eventos amostrados têm data, local e responsável corretos.
- Pelo menos 70% dos escalados respondem antes do compromisso.
- Zero acesso indevido confirmado entre unidades nos testes de homologação; qualquer incidente crítico bloqueia avanço.
- Restauração de backup executada e conferida.
- Medir uso útil do app entre participantes convidados: consultar agenda, confirmar escala ou acompanhar solicitação. Downloads isolados não são critério de sucesso.

São metas propostas para decisão de produto, não resultados de pesquisa nem garantias de desempenho.

## 11. Adoção, resistência e suporte

| Objeção provável | Resposta de produto e implantação |
|---|---|
| “Vai dar mais trabalho.” | Importar dados, treinar uma rotina e eliminar a planilha equivalente quando validada |
| “A sede vai vigiar tudo.” | Mostrar claramente quem vê o quê; agregados por padrão e dados delicados restritos |
| “Nossos irmãos não usam aplicativo.” | Manter acesso web, secretaria assistida, links e listas imprimíveis |
| “Aqui funciona de outro jeito.” | Separar regra institucional de preferência local; permitir parâmetros limitados |
| “Já temos sistema.” | Demonstrar a lacuna específica e integração/migração antes de propor substituição |
| “Se a internet cair?” | Operação leve, estados claros, contingência por rotina e rascunhos preservados quando seguro |

**Campeão por igreja:** uma pessoa responsável por dados, dúvidas e comunicação com o setor. Não precisa ser profissional de tecnologia.

**Ganho em sete dias de piloto:** cadastro inicial conferido, agenda da semana publicada e uma escala confirmada; a secretaria acompanha uma solicitação real até a conclusão. Usar material curto e prática acompanhada.

## 12. Privacidade e segurança como decisões de produto

A LGPD inclui convicção religiosa e filiação a organização religiosa entre os dados pessoais sensíveis. O cadastro de membro já merece proteção elevada, mesmo sem notas pastorais. O tratamento infantil exige avaliação do melhor interesse; a ANPD esclarece que podem existir bases dos arts. 7º ou 11, conforme o caso, e não apenas uma regra universal de consentimento. [S21–S22]

Decisões recomendadas:

- Mapear finalidade, base legal, retenção e compartilhamento por processo com responsáveis institucionais.
- Definir quem exerce cada papel no tratamento de dados; não presumir que a árvore de igrejas determine automaticamente responsabilidades jurídicas.
- Não disponibilizar diretório público de membros, doações individuais ou histórico disciplinar.
- Manter informações pastorais fora do cadastro geral; começar com agendamento e encaminhamento mínimos.
- Para menores, vínculo de responsável e restrições claras de visualização, publicação e retirada.
- Usar autenticação reforçada para perfis privilegiados, isolamento por unidade e logs úteis sem replicar conteúdo sensível.
- Registrar alteração de permissão, exportação e emissão documental; revisar acessos na troca de líderes.
- Ter backup restaurável, plano de incidente e processo de correção/exportação/eliminação conforme obrigações aplicáveis.
- Limitar personalizações e campos sensíveis; não permitir formulário arbitrário sem revisão.
- Não usar IA para avaliar fé, disciplina, intenção de doação ou “risco de afastamento”.

Isso não é certificação de conformidade; é um conjunto de decisões para orientar concepção e revisão especializada.

## 13. Baixo custo e limites do desenvolvimento próprio

Começar com uma aplicação modular e operação simples, sem exigir microserviços. Ter uma base lógica consistente, armazenamento de anexos controlado, observabilidade básica e processos de recuperação.

Essa simplicidade não significa acoplar o código ao Belém. Separar núcleo, configuração ministerial e deployment: tema/identidade, hierarquia, vocabulário, templates e integrações variam por instância. Um fork deve ser exceção para divergência de produto que não caiba em configuração ou extensão estável.

Usar provedores existentes para vídeo, mapas/rotas, e-mail e pagamentos quando necessário. No início, compartilhar links pelo WhatsApp pode resolver parte da divulgação; em paralelo, um experimento transacional controlado deve medir opt-in, entrega, custo e responsabilidade editorial antes de qualquer automação oficial.

A experiência móvel pode incluir um canal Flutter Web se os testes de uso forem satisfatórios. Publicação nas lojas deve considerar o app existente, propriedade das contas, notificações e manutenção; não é decisão apenas de framework.

Não construir como produtos completos no início Bíblia/Harpa próprias, rede social, marketplace de profissionais, chat geral, IA pastoral decisória, transmissão própria ou contabilidade completa. Essas capacidades aparecem em concorrentes e ampliam manutenção, moderação, licenciamento ou risco; ainda assim, precisam de presença mínima controlada — integração licenciada, experimento moderado, sandbox ou discovery — para que não virem lacunas invisíveis do desenho nem surpresas tardias de arquitetura.

## 14. Modelo comercial e governança

O patrocinador institucional, o contratante e quem paga podem ser atores diferentes. Precisam estar definidos antes de escalar.

Hipótese inicial: contrato por setor/campo ou acordo institucional com unidades cobertas. Facilita implantação top-down, mas concentra receita e exige continuidade contratual. Não apresentar preço sem conhecer número de unidades, migração, suporte, custos de pagamentos e responsabilidades.

Na expansão, cada ministério tende a ser contratante e instância independente, ainda que compartilhe o mesmo núcleo de software. O modelo comercial precisa distinguir licenciamento do núcleo, implantação, configuração ministerial, hospedagem e suporte; não presumir consolidação de dados entre ministérios.

Separar três fluxos:

1. Contribuições dos membros para a igreja.
2. Repasses eclesiásticos entre unidades, quando previstos.
3. Receita do SaaS e participação comercial contratada.

A participação recorrente do canal precisa de regra aprovada, beneficiário identificado, vigência e extrato conferível. Não deve ser invisível nem misturada à tesouraria eclesiástica.

## 15. Próximo passo prático

Fazer uma rodada de descoberta com secretaria da sede/setor, duas secretarias locais, dirigente, tesouraria, EBD e um líder de grupo. Observar tarefas reais, não apenas coletar desejos.

Obter, com autorização e preferencialmente anonimizados:

- Um cadastro e seu histórico de alteração.
- Uma carta e o caminho completo de aprovação/recebimento.
- Uma escala e um caso de substituição.
- Um relatório de EBD.
- Um fechamento/relatório administrativo já exigido.
- Uma publicação de evento entre igrejas.
- Uma demonstração do ADBELEMSP e do sistema que o alimenta.

Registrar: quem inicia, quem decide, quem recebe, tempo gasto, exceções, sistema usado, dados sensíveis e origem oficial da informação.

**Entregável seguinte:** matriz de aderência “já existe / funciona parcialmente / falta”, mapa de permissões e backlog fechado do piloto. A lista ampla deste relatório é um universo de possibilidades, não compromisso de implementação integral.

## 16. Fontes consultadas

Fontes públicas consultadas em 1º de dezembro de 2026. Páginas comerciais podem mudar. Descrições das lojas são declarações dos desenvolvedores. Os links abaixo permitem revisar a evidência sem depender das conclusões propostas.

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

