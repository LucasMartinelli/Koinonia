# SPEC-F26 — Relatórios por nível e emissão formal

> **Camada:** especificação funcional<br>
> **Status:** rascunho<br>
> **Módulo/funcionalidades:** M09 — F26; consome dados de M02, M08 e demais módulos<br>
> **Responsável:** a definir<br>
> **Última atualização:** 2026-12-05<br>
> **Origem:** [Concepção funcional consolidada](../../02-produto/concepcao-funcional-consolidada.md) (M09/F26), [auditoria dos fluxos da Igreja local](../../05-implantacao/auditoria-fluxos-igreja-local-2026-12-05.md) — achado 5

## 1. Objetivo da fatia

Transformar os dados operacionais em relatórios úteis e formalmente emitíveis em **cada** nível administrativo, respeitando o princípio central: **a emissão de relatórios do próprio escopo não depende de permissão superior** — a secretaria da Igreja emite os relatórios operacionais da sua igreja; o tesoureiro da Igreja emite os financeiros da sua igreja. O que depende de concessão superior é a **consolidação** acima do próprio escopo (setor sobre igrejas, ministério sobre setores) e a **expansão para detalhe individual**, que exige permissão própria (regra de M09).

Hoje não existe emissão em nível algum: o protótipo exibe apenas um painel de barras sem exportação, e a secretaria local sequer acessa a área. Esta spec define o catálogo por competência, os requisitos de emissão formal e os limites de exposição.

## 2. Usuários e permissões

| Papel | Pode emitir | Escopo/limite |
|---|---|---|
| `SECRETARIA` em Igreja | Relatórios operacionais de secretaria da própria Igreja: rol, cadastros incompletos, movimentações, solicitações, documentos emitidos, aniversariantes | Somente a unidade da concessão; não inclui tesouraria |
| `TESOUREIRO` em Igreja | Relatórios financeiros da própria Igreja: livro-caixa, lançamentos por categoria, prestação de contas, pendências de conciliação | Somente a unidade da concessão; não inclui pessoas além do estritamente necessário |
| `DIRIGENTE` em Igreja | Visão gerencial da própria Igreja: indicadores de membresia, frequência agregada, pendências | Agregados; motivos restritos e dados sensíveis nunca entram |
| `SECRETARIA`/`TESOUREIRO`/`DIRIGENTE` em Sede Setorial | Os relatórios do próprio nível **mais** consolidados das igrejas subordinadas dentro da abrangência | Consolidado é agregado por unidade; expandir para detalhe individual exige permissão própria na operação correspondente |
| Administração na Sede do Ministério | Consolidado ministerial e cobertura da rede | Conforme concessão explícita; relatório agregado nunca justifica abrir ficha individual |
| `LIDER` | Indicadores do próprio grupo/escala, quando configurado | Nunca dados financeiros nem fichas de pessoas |
| Membro | — | Sem relatórios operacionais |

## 3. Escopo

### Dentro do escopo

- catálogo de relatórios por competência, calculado no servidor por papel, unidade e abrangência;
- emissão formal: parâmetros (período, unidade dentro do escopo, categorias), formato PDF/CSV, registro de emissão;
- painel de indicadores com origem, período, completude e data de atualização (já presente no protótipo — preservar);
- auditoria de exportação;
- proteção contra reidentificação em agregados pequenos.

### Fora do escopo

- relatórios externos estatísticos denominacionais (evolução de F04);
- integração contábil e exportação para contador (depende de D-0026);
- agendamento automático e distribuição recorrente de relatórios;
- construtor livre de relatórios.

### Núcleo x adaptação ministerial

- **Núcleo reutilizável:** motor de emissão, catálogo por competência, registro auditado, regras de agregação e drill-down.
- **Configuração da instância AD Belém:** lista de relatórios homologados, nomenclatura, periodicidade esperada (ex.: prestação mensal).
- **Pode variar por ministério:** quais relatórios existem, quem aprova sua criação, máscaras e mínimos de agregação.

## 4. Conceitos e dados

| Conceito/dado | Descrição | Sensível? | Fonte oficial |
|---|---|---:|---|
| Relatório do catálogo | Definição homologada com competência, parâmetros e formato | Não | Configuração ministerial |
| Emissão | Ato de gerar um artefato (PDF/CSV) com parâmetros e conteúdo datados | Sim | Registro de auditoria |
| Consolidado | Agregação por unidade dentro da abrangência, sem detalhe individual | Sim | Dados operacionais |
| Drill-down | Expansão de um agregado para o detalhe da unidade/pessoa | Sim | Exige permissão própria — nunca deduzida do acesso ao agregado |
| Completude | Percentual de unidades/períodos com dados válidos no relatório | Não | Calculado na emissão |

## 5. Fluxo principal

1. O operador abre Relatórios. O sistema apresenta apenas os relatórios do catálogo para os quais ele tem competência na unidade/contexto atual — não há página universal.
2. O operador escolhe o relatório e configura os parâmetros: período e, quando o escopo permite, a unidade (sempre dentro da abrangência).
3. O sistema mostra a prévia com metadados obrigatórios: origem dos dados, período, cobertura/completude e data de atualização.
4. O operador emite: o sistema gera o artefato (PDF ou CSV), registra a emissão em auditoria (quem, qual relatório, parâmetros, unidade, data) e entrega o arquivo.
5. Consolidados exibem agregados por unidade. Qualquer expansão para detalhe individual verifica permissão própria no servidor; sem ela, o agregado é o limite.

Resultado esperado: cada nível emite o que é de sua competência sem depender do superior; nenhum nível transforma agregado em vigilância individual.

## 6. Fluxos alternativos e exceções

| Cenário | Comportamento esperado |
|---|---|
| Dados incompletos no período | Emitir mesmo assim, com completude declarada no próprio artefato; nunca apresentar dado parcial como completo |
| Unidade sem movimento | Relatório emitido com zeros explícitos — ausência de movimento é informação, não erro |
| Grupo/agregado pequeno com risco de reidentificação | Suprimir ou agrupar conforme limiar da configuração ministerial (regra de M09) |
| Exportação de dados pessoais | Registrada em auditoria com finalidade; exportação em massa fora do catálogo não existe nesta fatia |
| Tentativa de drill-down sem permissão | Negação auditada; o agregado permanece disponível |
| Relatório financeiro por perfil não financeiro | Não aparece no catálogo do operador — a competência é por domínio, não apenas por nível |

## 7. Estados da interface

- catálogo vazio para perfil sem competência (com orientação, não erro);
- prévia carregando;
- prévia com metadados de origem/atualização/completude;
- emissão em andamento e artefato pronto;
- erro de geração com nova tentativa;
- consolidado com linhas não expansíveis claramente identificadas.

## 8. Regras de validação

| Campo/ação | Regra | Mensagem/comportamento |
|---|---|---|
| Período | Obrigatório; fim não anterior ao início; limitado à existência da unidade | Validação no formulário e no servidor |
| Unidade | Sempre dentro do escopo; revalidada no servidor | Negação auditada |
| Formato | PDF para leitura/impressão; CSV apenas quando o relatório for tabular e homologado para exportação | Catálogo define por relatório |
| Drill-down | Permissão própria na unidade e operação correspondente, verificada no servidor a cada expansão | Nunca deduzir do acesso ao consolidado |

## 9. Notificações, auditoria e privacidade

- **Notificações:** nenhuma nesta fatia.
- **Eventos auditados:** emissão (relatório, parâmetros, unidade, operador), exportação CSV, drill-down em consolidado, negações.
- **Dados proibidos em logs:** conteúdo do relatório, CPF, valores individuais de contribuição.
- **Privacidade:** relatório agregado não é justificativa para abrir ficha individual (SPEC-F02 §9); contribuições individuais nunca aparecem em relatório de líder ou dirigente sem papel financeiro; motivos de movimentação sensíveis ficam fora de qualquer relatório operacional.

## 10. Métricas

| Métrica | Como medir | Por quê |
|---|---|---|
| Emissões por relatório/nível | Auditoria | Quais relatórios têm valor real |
| Tempo de preparo da prestação | Comparação com o processo manual atual | Dor central de F26 |
| Completude média dos consolidados | Metadados das emissões | Qualidade da operação da rede |
| Drill-downs negados | Auditoria | Uso indevido ou competência mal distribuída |

## 11. Critérios de aceite

- [ ] Dado que a secretaria da Igreja X abre Relatórios, então ela vê relatórios operacionais de secretaria da própria igreja — sem precisar de permissão superior — e nenhum relatório financeiro.
- [ ] Dado que o tesoureiro da Igreja X emite o livro-caixa do mês, então o artefato traz origem, período, data de atualização e completude, e a emissão é registrada em auditoria.
- [ ] Dado que a secretaria setorial abre o consolidado do setor, então vê agregados por igreja do seu escopo e nenhuma igreja fora dele.
- [ ] Dado que a secretaria setorial tenta expandir o consolidado para o rol individual de uma igreja sem permissão própria, então o servidor nega e audita.
- [ ] Dado um período sem movimento, quando o relatório é emitido, então consta explicitamente a ausência de movimento e a completude.
- [ ] Nenhum relatório do catálogo expõe motivos sensíveis, contribuições individuais ou dados de crianças além do estritamente homologado.

## 12. Dependências

- módulos de origem (M02, M08, M03) com dados reais;
- SPEC-F02 — escopo, abrangência e a regra de que agregado não abre ficha;
- decisões pendentes: D-0007 (matriz de dados sensíveis), D-0030 (escopo de leitura operacional — afeta o drill-down), D-0026 (exportação contábil);
- capabilities efetivas calculadas no servidor (achado 9 da auditoria).

## 13. Perguntas abertas

| Pergunta | Quem responde | Bloqueia implementação? |
|---|---|---:|
| Quais relatórios cada nível realmente usa hoje — e em que periodicidade? | Secretarias, tesourarias, dirigentes | Sim — define o catálogo inicial |
| Livro-caixa e prestação seguem modelo formal existente (livro físico, planilha)? Qual layout é aceito? | Tesouraria e Comissão de Contas | Sim para os financeiros |
| Limiar de supressão contra reidentificação em agregados pequenos | Privacidade e secretaria principal | Não — pode começar com valor conservador |
| CSV é necessário no piloto ou PDF basta? | Secretarias e tesourarias | Não |
