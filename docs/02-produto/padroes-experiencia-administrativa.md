# Padrões de experiência do administrativo

> Fonte viva de composição visual e editorial do backoffice. Não substitui specs funcionais; orienta como qualquer módulo compõe cabeçalho, ações, coleções, detalhes, formulários e estados sem reinventar a interface.

## 1. Princípio

O administrativo é uma ferramenta operacional densa, não um painel decorativo. A interface deve ser reconhecível como um único produto mesmo quando os domínios variam. Consistência significa usar a mesma gramática de composição, não tornar todas as páginas idênticas.

Hierarquia permanente:

1. identidade da AD Belém;
2. tarefa operacional do usuário;
3. dados necessários à decisão;
4. ornamentação — quase nunca.

A natureza white-label permanece invisível. Nenhuma superfície usa “instância”, “tenant”, “white-label”, “pipeline” ou nomenclatura técnica de implementação.

## 2. Camadas arquiteturais

| Camada | Responsabilidade | Exemplos atuais |
|---|---|---|
| Tokens/fundação | cor, tipografia, espaço, raio, movimento, elevação | `design-system`, aliases `--color-*`, `--space-*` |
| Primitivos | controles pequenos e independentes de domínio | `ko-button`, `ko-tag`, campos, superfícies |
| Compostos operacionais | combinações reutilizáveis de primitivos | `ko-page-header`, `ko-view-tabs`, `ko-status-indicator`, `ko-pagination`, `ko-empty-state`, `ko-detail-drawer`, `.view-nav`, contratos `.data-toolbar`, `.menu-panel`, `.drawer-*`, `.timeline` |
| Padrões de página | receitas composicionais por tipologia | gestão de registros, processos, documentos, workspace, formulário |
| Domínio | regras, vocabulário, permissões, dados e células especializadas | Pessoas, Solicitações, Documentos, Tesouraria |
| Página | composição explícita da tipologia com capacidades do domínio | `pessoas-page`, `solicitacoes-page` |

Contratos CSS compartilhados são legítimos quando a composição precisa variar por domínio. Nem todo padrão deve virar componente Angular; componente monolítico com dezenas de entradas é anti-pattern.

## 3. Tipologias de página

### Workspace operacional

Ex.: Início. Composição orientada a fila de trabalho, sinais prioritários e ações frequentes. Pode ter métricas e painéis, mas um único destaque principal por região. Não é uma lista de registros genérica.

A base visual do workspace é compartilhada: `.quick-actions`, `.metric-strip`, `.home-grid` e `.section-heading` vivem na fundação global. O domínio decide quais cartões, pendências e painéis existem; não recria a geometria dessas regiões por página.

### Gestão de registros

Ex.: Pessoas, Acessos, Grupos, Unidades. Anatomia recomendada:

1. `ko-page-header` com título e ação primária;
2. visões da coleção com `ko-view-tabs`;
3. toolbar com busca, filtros frequentes, ordenação e contagem;
4. filtros ativos removíveis;
5. tabela/lista especializada;
6. ações contextuais discretas;
7. paginação;
8. detalhe em drawer/página conforme complexidade.

### Gestão de processos

Ex.: Solicitações e Batismo. A listagem deve comunicar etapa atual, responsável pela próxima ação e tempo. Visões representam estados operacionais reais (“Em andamento”, “Requerem minha ação”), não categorias abstratas.

### Gestão documental

Ex.: Documentos. Além da coleção, pode haver resumo por tipo documental quando isso orienta emissão. Documento, processo de origem e segunda via devem ser distintos visualmente, sem expor regras internas como jargão.

### Gestão temporal

Ex.: Agenda e Escalas. O tempo é a primeira dimensão; uma lista tabular comum não precisa dominar a página. Painéis de próximos eventos, grade, montagem e conflitos são especializações legítimas usando os mesmos primitivos.

### Visualização de entidade

- Popover: esclarecimento breve e reversível.
- Drawer: consulta rápida, contexto moderado ou ações pontuais sem sair da coleção.
- Modal: decisão/formulário curto que exige atenção.
- Página dedicada: histórico extenso, edição complexa ou múltiplas relações.

Não usar modal para navegar uma ficha longa nem drawer para uma confirmação destrutiva simples.

### Formulários

Uma coluna por padrão; agrupar apenas campos realmente relacionados. Rótulo visível, ajuda antes do campo quando necessária, erro abaixo do campo, obrigatório explicitado sem ornamentação. Não transformar cadastro simples em wizard.

### Relatórios

Priorizam recorte, competência, unidade, origem/destino e exportação. Tabelas analíticas podem ser mais densas, mas mantêm a mesma tipografia, alinhamento numérico e estados.

## 4. Cabeçalho e ações

`ko-page-header` é o contrato canônico.

- Título sempre objetivo, no vocabulário do módulo.
- Descrição é opcional; não repetir o óbvio nem usar slogan.
- Informação contextual operacional pode aparecer quando muda a interpretação da página (“6 em andamento · nenhuma requer sua ação”).
- Uma ação primária no máximo.
- Ações utilitárias usam `.quiet-action` ou menu.
- Ações secundárias relevantes usam `appearance="outlined"`.
- Destrutivas não ocupam posição primária.

## 5. Visões, filtros e toolbar

`ko-view-tabs` representa visões predefinidas da mesma coleção. Não usar pills soltas para esse papel. Contadores só quando operacionais.

Quando a navegação alterna rotas/subpáginas de um mesmo módulo — não apenas uma nova filtragem da coleção — usar `.view-nav` com links. O acabamento visual acompanha as abas operacionais, mas a semântica permanece de navegação. Tesouraria é a referência atual.

Contrato `.data-toolbar`:

- busca à esquerda, largura moderada;
- filtros frequentes como controles silenciosos;
- filtros avançados revelados progressivamente em `.menu-panel`/`p-popover`;
- ordenação próxima aos filtros;
- contagem de resultados à direita;
- filtros ativos em linha própria, removíveis, com “Limpar filtros”.

Busca, filtros e ordenação devem refletir dados existentes. Não exibir controles sem utilidade no recorte.

## 6. Tabelas

Tabela é superfície de trabalho, não DataTable genérica.

- Cabeçalho discreto, peso semântico maior que o corpo.
- Linhas densas, mas com leitura confortável.
- Hover sutil; foco visível; ações não competem com o conteúdo.
- Colunas numéricas à direita com `tabular-nums`.
- Datas e horários com formato consistente.
- Identidade de pessoa/documento combina nome e uma única informação auxiliar relevante.
- IDs técnicos só aparecem quando necessários à rastreabilidade operacional; nunca como ornamento.
- Células especializadas pertencem ao domínio; a base visual é compartilhada.

## 7. Situação e indicadores

`ko-status-indicator` é a forma padrão para situação de negócio em listagens: texto explícito + ponto pequeno. Badges preenchidos ficam reservados a categorias ou contagens, não a todo estado.

Linguagem:

- neutro: estado normal/cadastral (“Ativo” não é automaticamente verde);
- progresso: enviado, em análise, aguardando etapa;
- sucesso: aprovado, emitido, homologado, concluído;
- atenção: devolvido, pendência que exige correção;
- perigo: vencido, revogado, cancelado, erro/bloqueio;
- inativo: transferido, encerrado, falecido, excluído.

Cor nunca é o único canal: sempre há texto. Amarelo não representa qualquer ausência genérica.

## 8. Detalhes, histórico e estados

Drawers de consulta usam `ko-detail-drawer` como casca canônica: largura, overlay, papel de diálogo, cabeçalho, título, subtítulo, ícone/líder visual e fechamento. O conteúdo permanece no domínio e compõe `.drawer-section`, `.drawer-list`, `.drawer-actions` e `.drawer-line`. Quando uma página precisa de acabamento próprio, usar `panelClass` para especializar a casca sem recriar comportamento de abertura, foco ou fechamento.

Histórico operacional usa `.timeline`, traduzindo eventos para linguagem compreensível, com data, ator e consequência quando existirem nos dados. Não inventar auditoria.

Estados não ideais:

- carregamento com skeleton compatível com a estrutura final;
- erro com ação de tentar novamente;
- módulo vazio é diferente de busca sem resultado;
- filtros sem correspondência oferecem limpeza/ajuste;
- ausência de permissão explica o que o usuário pode fazer;
- confirmações e falhas de operação passam pelo feedback global.

## 9. Diretrizes editoriais

Falar como secretaria, pastorado e liderança — não como arquitetura.

Substituições obrigatórias quando aparecerem em UI:

- “pipeline” → “processos em andamento”, “acompanhamento” ou a etapa real;
- “custódia” → “responsável pela próxima etapa”;
- “completude” → “pendências cadastrais” ou “informações pendentes”;
- “recorte” → omitir ou usar “visão/período/unidade”, conforme o sentido;
- slugs/enums → rótulos em português natural;
- plural artificial → pluralizar corretamente.

Evitar explicação excessiva, frase de efeito, texto motivacional e precisão falsa. Erro deve dizer o que aconteceu, por que importa e qual é o próximo passo.

## 10. Anti-patterns

- um template rígido para todos os módulos;
- componente de tabela com regras de Pessoas/Solicitações embutidas;
- badges coloridos em todas as colunas;
- múltiplos botões primários no cabeçalho;
- botões desabilitados sem explicação quando a indisponibilidade importa;
- IDs, enums, nomes de propriedade e jargão de desenvolvimento expostos;
- overrides locais de toolbar, tabs, paginação, drawer ou estado vazio;
- arcos/ogivas ou raios assimétricos decorativos — proibidos pela identidade;
- grandes ilustrações em estados vazios operacionais;
- animação de entrada em listas densas.

## 11. Implementação de referência

Módulos de referência: **Pessoas**, **Solicitações** e **Documentos**. Eles validam respectivamente gestão cadastral, processos e gestão documental. Novas páginas devem copiar a composição, não inventar uma variante visual.

Componentes compartilhados introduzidos/consolidados nesta rodada:

- `ko-view-tabs` — visões predefinidas;
- `ko-status-indicator` — situação textual sem badge excessivo;
- `ko-pagination` — paginação textual consistente;
- `ko-empty-state` — vazio/sem correspondência objetivo;
- `ko-detail-drawer` — casca compartilhada de consulta detalhada;
- `.view-nav` — navegação entre subrotas de um mesmo módulo;
- contratos `.data-toolbar`, `.menu-panel`, `.filter-trigger`, `.active-filters`, `.drawer-*`, `.timeline`;
- contratos de workspace `.quick-actions`, `.metric-strip`, `.home-grid`, `.section-heading`.

## 12. Estado compartilhável de listagens

Listagens operacionais de referência preservam visão, busca, filtros, ordenação e paginação na query string sempre que esses controles existirem. O contrato usa chaves curtas e estáveis (`view`, `q`, `status`, `tipo`, `unidade`, `periodo`, `ordem`, `pagina`), omite valores padrão e serializa filtros multivalorados com `|`. O utilitário `syncQueryState` em `shared/query-state.ts` sincroniza signals com `replaceUrl`, sem criar loops de navegação nem encher o histórico a cada tecla digitada.

A URL é fonte de compartilhamento e restauração de contexto, não repositório de estado transitório. Não serializar drawers abertos, menus, foco, rascunhos de formulário ou mensagens de validação. Links profundos próprios do domínio podem coexistir (por exemplo, `pessoa` em Pessoas), desde que a sincronização da listagem não apague essas chaves.

Expansão já iniciada: Tesouraria, Relatórios, Escalas, Batismo, Agenda, Acessos, Acolhimento, EBD, Grupos, Unidades e Minha conta consomem `ko-status-indicator` quando a informação é situação operacional; Tesouraria usa `.view-nav`; estados vazios de coleções em Pessoas, Solicitações, Documentos, Tesouraria, Relatórios, Escalas, Batismo, Acessos e Grupos usam `ko-empty-state`. IDs técnicos foram removidos das listagens operacionais quando não eram necessários à consulta rápida. `ko-tag` continua legítimo para categorias, contagens e alertas pontuais — não como substituto universal de situação. O antigo `StatusSeverityPipe` não deve ser usado em páginas novas; a semântica vive no vocabulário do `ko-status-indicator` ou em decisões explícitas do domínio.

A migração é incremental: preservar comportamento e permissões, substituir primeiro duplicações visuais, remover implementações obsoletas somente depois de validar no navegador.
