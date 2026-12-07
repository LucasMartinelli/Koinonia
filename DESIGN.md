---
version: alpha
name: Koinonia
description: Sistema visual em validação para a secretaria, a área do membro e as páginas públicas de ministérios assembleianos, com a AD Belém como primeira instância.
# Início dos valores gerados por tokens:generate
colors:
  primary: "#005AAA"
  brand-primary-strong: "#0F2E5A"
  brand-accent: "#EB8747"
  brand-action-warm: "#EB8747"
  surface-canvas: "#FFFFFF"
  surface-muted: "#EDF1F5"
  surface-inverse: "#0F2E5A"
  surface-app: "#F5F7FA"
  surface-field: "#FBFCFD"
  surface-sunken: "#E1E7ED"
  surface-interactive: "#EDF1F5"
  surface-overlay: "#FFFFFF"
  text-primary: "#242B35"
  text-secondary: "#5B6672"
  text-tertiary: "#697684"
  text-placeholder: "#697684"
  text-disabled: "#9AA6B2"
  text-inverse: "#FFFFFF"
  text-on-accent: "#242B35"
  border-subtle: "#CBD3DC"
  border-strong: "#9AA6B2"
  focus-ring: "#005AAA"
  status-info: "#005AAA"
  status-success: "#00933C"
  status-warning: "#F8C200"
  status-danger: "#A31721"
typography:
  display:
    fontFamily: "\"Montserrat\", system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: 2.9375rem
    fontWeight: 600
    lineHeight: 1
  title:
    fontFamily: "\"Montserrat\", system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: 1.1875rem
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "\"Nunito\", system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: 0.9375rem
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: "\"Montserrat\", system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: 0.9375rem
    fontWeight: 600
rounded:
  "button": 8px
  "card": 12px
  "modal": 16px
  "pill": 999px
spacing:
  "widget-gap": 20px
  "1": 4px
  "2": 8px
  "3": 12px
  "4": 16px
  "5": 20px
  "6": 24px
  "8": 32px
  "10": 40px
  "12": 48px
# Fim dos valores gerados por tokens:generate
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.text-inverse}"
    typography: "{typography.label}"
    rounded: "{rounded.button}"
  button-primary-hover:
    backgroundColor: "{colors.brand-primary-strong}"
    textColor: "{colors.text-inverse}"
  field:
    backgroundColor: "{colors.surface-canvas}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body}"
  navigation:
    backgroundColor: "{colors.surface-inverse}"
    textColor: "{colors.text-inverse}"
  status-success:
    backgroundColor: "{colors.surface-canvas}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body}"
  agenda-card:
    backgroundColor: "{colors.surface-canvas}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.card}"
  agenda-metadata:
    textColor: "{colors.text-secondary}"
    typography: "{typography.body}"
  filter-region:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.text-primary}"
  divider:
    backgroundColor: "{colors.border-subtle}"
  focus-indicator:
    textColor: "{colors.focus-ring}"
  event-highlight:
    backgroundColor: "{colors.brand-accent}"
    textColor: "{colors.text-on-accent}"
  button-warm:
    backgroundColor: "{colors.brand-action-warm}"
    textColor: "{colors.text-on-accent}"
    rounded: "{rounded.button}"
    typography: "{typography.label}"
  notice-info:
    textColor: "{colors.status-info}"
    backgroundColor: "{colors.surface-canvas}"
  status-success-icon:
    textColor: "{colors.status-success}"
  notice-warning:
    textColor: "{colors.text-on-accent}"
    backgroundColor: "{colors.status-warning}"
  field-error:
    textColor: "{colors.status-danger}"
    backgroundColor: "{colors.surface-canvas}"
---

# Sistema de design do Koinonia

## Overview

**Em cada tarefa, deixe visíveis a unidade, o estado e a próxima ação permitida.** Uma secretária que trabalha pela sede e pelo setor precisa saber em nome de quem está agindo. Um membro que abre a escala no celular precisa reconhecer o ensaio e saber se a resposta foi recebida. A assinatura institucional identifica quem oferece o serviço. A hierarquia da tela acompanha a tarefa.

**Em validação · 2 de dezembro de 2026 · Tema claro para web responsiva.** Koinonia é o nome interno do projeto. A pesquisa registra evidências públicas do Ministério do Belém em São Paulo, primeira instância de referência. A seção 8 propõe o tema Belém. Este guia usa essa proposta e especifica como aplicá-la nas primeiras telas. A camada semântica deve permanecer estável para outros ministérios; cores, tipografia, assets e textos de marca pertencem ao pacote da instância. A identidade externa, o uso por unidade e as regras oficiais do brasão dependem de validação institucional. [Pesquisa visual](design/official-tokens.md) · [PRD do piloto](docs/02-produto/prd-plataforma-integrada.md)

**Para implementar uma tela**, escolha o componente pela função e confira seus estados em *Components*. Use as variáveis semânticas da distribuição CSS ou as exportações TypeScript. Por exemplo, a cor de fundo de `components.button-primary` resolve para `colors.primary`, que corresponde a `--color-brand-primary` e, no tema Belém, referencia `--adb-blue-600`. As outras chaves de `colors` correspondem a `--color-<papel>`. [Guia de integração e validação](design-system/README.md)

**Para alterar o sistema**, edite os primitivos e as métricas no JSON compartilhado e os aliases de cor no JSON do tema claro. A geração atualiza CSS, TypeScript e a região do YAML acima que vai de `colors` a `spacing`. As receitas em `components` e as orientações de uso são editadas neste documento. Para adaptar outro ministério, crie primitivos, assets e um mapeamento de aliases próprios; não edite receitas de componentes nem referencie `--adb-*` nelas. O YAML permite que uma ferramenta leia o sistema mesmo quando recebe apenas este arquivo. [Tokens compartilhados](design-system/themes/tokens.shared.json) · [Tema claro](design-system/themes/tokens.light.json) · [Formato DESIGN.md](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md)

| Área proposta | Primeira informação | Organização da tela |
|---|---|---|
| Gestão · `/gestao/` | Unidade e papel em uso | Título da rotina, filtros, resultados e ação da secretaria. Para o setor, apresentar os totais e as pendências autorizados. |
| Membro · `/membro/` | Compromisso, data e resposta atual | Uma coluna com contexto suficiente para decidir pelo celular. Manter a ação junto ao compromisso. |
| Pública · `/publico/` | Horário, local e igreja | Leitura aberta de conteúdo publicado. Exibir endereço e horários sem exigir conta. |

As três áreas seguem a proposta de frontend do piloto. A especificação funcional da tarefa determina campos, papéis e transições. [Arquitetura do MVP](docs/03-especificacoes/tecnicas/spec-tecnica-arquitetura-alto-nivel-mvp.md) · [Catálogo funcional](docs/02-produto/concepcao-funcional-consolidada.md)

A área **Gestão** é um único shell modular, não um conjunto de aplicativos separados por secretaria, tesouraria ou setor. A navegação deve deixar sempre visíveis unidade, papel e contexto em uso. No backoffice 100% mockado, o seletor de perfil/contexto é apenas ferramenta de demonstração; na experiência real, esses dados virão da sessão e das concessões. [Plano do backoffice mockado](docs/03-especificacoes/tecnicas/spec-tecnica-backoffice-mockado.md)

## Colors

Escolha a cor pelo significado. `primary`, `status-info` e `focus-ring` coincidem hoje. Use cada nome em seu próprio contexto para que um ajuste futuro no foco preserve a marca e os avisos.

| Intenção | Primitivo de origem | Aplicação |
|---|---|---|
| Ação e navegação | `--adb-blue-600`, `--adb-navy-900` | Primária azul com texto inverso. Marinho no cabeçalho e no hover da primária. Links em texto corrido levam sublinhado. |
| Destaque quente | `--adb-orange-500` | Laranja para marcadores de marca, iconografia e uma ação editorial pontual. Recebe `text-on-accent`. |
| Atenção funcional | `--adb-yellow-500` | Amarelo para chamar atenção a uma informação ou aviso. Não usar como acento de marca genérico; na homepage oficial ele é declarado, mas o acento quente visível é o laranja. |
| Superfície | `--adb-white`, `--adb-neutral-50`, `--adb-navy-900` | `surface-canvas` para leitura e edição, `surface-muted` para agrupar regiões e `surface-inverse` para faixas institucionais. A faixa inversa integra o tema claro. |
| Leitura e separação | `--adb-neutral-900`, `--adb-neutral-600`, `--adb-neutral-300` | Texto primário em conteúdo, secundário em metadados. `border-subtle` separa linhas já distinguíveis por posição e espaço. |
| Informação e sucesso | `--adb-blue-600`, `--adb-green-600` | Azul com a informação por escrito. Verde no ícone de confirmação ao lado da resposta legível em `text-primary`. |
| Atenção e erro | `--adb-yellow-500`, `--adb-crest-red` | Aviso amarelo com texto escuro. Erro em `status-danger` sobre branco, com motivo e ação de recuperação. O vermelho do brasão chega à UI por esse alias específico. |

### Pares verificados

Razões de contraste em sRGB para cores opacas. Para texto comum, adote 4,5:1 como mínimo AA. Use 3:1 para texto grande ou para informação visual necessária à identificação de controles e estados. Texto grande começa em 18 pt regulares ou 14 pt em negrito. Trate os títulos de 19 px e peso 600 do sistema como texto comum. [WCAG 2.2, contraste de texto](https://www.w3.org/TR/WCAG22/#contrast-minimum) · [Contraste de componentes](https://www.w3.org/TR/WCAG22/#non-text-contrast)

| Primeiro plano / fundo | Razão | Decisão |
|---|---:|---|
| `text-primary` / `surface-canvas` ou `surface-muted` | 12,87:1 / 11,99:1 | Corpo, valores e rótulos. |
| `text-secondary` / `surface-canvas` ou `surface-muted` | 7,46:1 / 6,95:1 | Ajuda, horários e metadados. |
| `text-inverse` / `primary` ou `surface-inverse` | 6,90:1 / 13,47:1 | Botão e navegação. O primeiro par atende a AA para texto comum. |
| `text-on-accent` / `brand-accent` ou `brand-action-warm` | 4,96:1 | Rótulos de destaque quente. Branco sobre esse laranja cai para 2,60:1. |
| `text-on-accent` / `status-warning` | 7,79:1 | Avisos em amarelo. Branco sobre esse amarelo cai para 1,65:1. |
| `status-success` ou `status-danger` / `surface-canvas` | 4,01:1 / 7,77:1 | Verde para ícone com legenda escura. Vermelho também comporta mensagem de erro em texto comum. |
| `border-subtle` / `surface-canvas` | 1,48:1 | Divisor decorativo. Em campo cuja borda identifica a área editável, use `text-secondary` para o contorno. |
| `focus-ring` / `surface-canvas` ou `surface-inverse` | 6,90:1 / 1,95:1 | Foco azul em superfície clara. Sobre marinho, use `text-inverse` no anel e deixe um intervalo visível ao redor do controle. |

### Assinatura institucional

| Situação | Arquivo a usar |
|---|---|
| Cabeçalho claro com espaço para o nome do ministério | [Assinatura horizontal](design/referencias-assets/logo-ad-belem-horizontal-site.webp) |
| Identificação compacta em fundo claro | [Brasão colorido chapado](design/referencias-assets/logo-ad-belem-2024-chapado.png) |
| Cabeçalho marinho | [Versão negativa branca](design/referencias-assets/logo-ad-belem-negativo-4x.png) |
| Referência para uma identificação de app ou avatar, sujeita à validação de uso | [Brasão moderno com palmeiras](design/referencias-assets/logo-ad-belem-moderno.png) · [Ícone publicado do ADBELEMSP](design/referencias-assets/app-icon-adbelemsp-1024.png) |
| Reprodução em uma tinta escura | [Versão monocromática](design/referencias-assets/logo-ad-belem-2024-mono.png) |

O cabeçalho institucional segue a família clássica. O app ADBELEMSP usa a família moderna, com outro desenho da fachada e outra paleta. Escolha uma família para cada composição. Os primitivos `--adb-modern-*` registram cores medidas no arquivo. Para compor a UI, escolha os aliases semânticos do tema. Preserve o arquivo, a proporção e as cores. Quando a imagem for a única identificação, forneça o nome da instituição como texto alternativo. Se o mesmo nome já estiver ao lado no mesmo link, use `alt=""` na imagem. Confira a legibilidade no tamanho final. A comunicação do ministério ainda precisa confirmar área de proteção, tamanho mínimo e autorização de uso. Rádio, TV, jornal e outras convenções têm identidades próprias. [Inventário e procedência dos arquivos](design/referencias-assets/FONTES.md)

Os arquivos acima pertencem ao pacote de marca da AD Belém. Componentes do núcleo devem consumir slots configuráveis — logo horizontal, brasão, ícone e nome exibido — não estes caminhos diretamente. Outro ministério deve fornecer assets autorizados e textos alternativos próprios.

## Typography

| Papel | Aplicação |
|---|---|
| `display` | Montserrat para abertura institucional curta. Em largura estreita, use `title` quando o nome da igreja ocupar várias linhas. Preserve o nível semântico do título. |
| `title` | Montserrat para o nome da rotina, do grupo ou do evento. “Escala do coral” identifica a tarefa melhor que “Visão geral”. |
| `body` | Nunito para leitura continuada, valores de formulário, datas, mensagens e células de tabela. |
| `label` | Montserrat para rótulos de campo, navegação e verbos de ação. Permita quebra de linha e herde uma entrelinha legível do contexto. |

A escala traduz 47, 19 e 15 px da pesquisa em `rem`, usando 16 px como referência de conversão. Preserve a preferência de tamanho do navegador. Use as pilhas de fallback do YAML e verifique nomes longos e acentos com a fonte do sistema. Montserrat e Nunito são a intenção declarada no kit digital e cobrem toda a interface: dados operacionais, documentos, identificadores, datas e valores usam a família do contexto com algarismos tabulares quando o alinhamento importar. Arquivos de fonte, licença e distribuição precisam ser verificados ao integrar o tema.

## Layout

Use a largura do conteúdo para decidir quando reorganizar a tela. Os limites a seguir vêm do kit/base Elementor e servem como pontos de partida para as três áreas; blocos da homepage oficial ampliam o conteúdo para 1400 px, mas isso não foi promovido automaticamente ao padrão do produto.

| Referência | Comportamento proposto |
|---|---|
| `--layout-container-max` · 1140 px | Centralize o conteúdo amplo e mantenha margens laterais. Formulários usam apenas a largura necessária aos campos. |
| `--layout-breakpoint-tablet` · até 1024 px | Recolha a navegação lateral quando faltar espaço. Mantenha o nome da unidade e o acesso ao seletor de contexto visíveis. |
| `--layout-breakpoint-mobile` · até 767 px | Empilhe rótulos, campos e ações. Na escala, mantenha data e estado junto ao título. Em listas, preserve o vínculo entre cada valor e seu rótulo. |
| `spacing.widget-gap` → `--space-widget-gap` | Use os 20 px entre grupos independentes, como filtros e resultados. Aproxime rótulo, campo e mensagem de validação para que sejam lidos juntos. |

**Espaçamento.** Escolha na escala derivada do produto. Em um formulário, comece com `--space-1` ou `--space-2` entre rótulo, campo e ajuda. Use `--space-3` ou `--space-4` para o preenchimento de grupos compactos. A distância observada entre widgets corresponde a `--space-5`. Reserve os passos maiores para separar seções. Os tamanhos de alvo de toque são critérios de uso independentes do espaçamento.

Teste a leitura em 320 CSS px e a ampliação do texto a 200%. Uma tabela que dependa de comparação em duas dimensões pode ter rolagem própria, com cabeçalhos associados e acesso por teclado. Mantenha filtros e ações gerais dentro da largura da página. [WCAG 2.2, refluxo](https://www.w3.org/TR/WCAG22/#reflow) · [Ampliação de texto](https://www.w3.org/TR/WCAG22/#resize-text)

## Elevation & Depth

Separe o formulário da listagem com espaço, título de seção e mudança entre `surface-canvas` e `surface-muted`. Mantenha cartões e botões planos em repouso. Reserve `--shadow-card-proposed` para um cartão que precise se destacar do plano de leitura e `--shadow-overlay-proposed` para um painel sobreposto. Ambas são propostas do Koinonia. `--shadow-control-default` preserva o efeito observado no site de origem para reprodução histórica.

**Empilhamento.** Use os níveis propostos em ordem crescente dentro do mesmo contexto CSS. Conteúdo usa `--z-base` (0), regiões aderentes `--z-sticky` (100), cabeçalho fixo `--z-header` (200), sobreposição `--z-overlay` (400), modal `--z-modal` (500) e notificações transitórias `--z-toast` (600). Mantenha o foco visível ao rolar. Em diálogos, dê título à janela, leve o foco para dentro e devolva-o ao acionador ao fechar.

**Movimento.** A escala é uma proposta para interação. Use `--motion-duration-fast` para mudanças curtas de cor, `--motion-duration-base` para abrir uma região e `--motion-duration-slow` para deslocar um painel maior. A curva compartilhada é `--motion-ease-standard`. Com `prefers-reduced-motion: reduce`, apresente a mudança de estado diretamente e preserve o texto que comunica o resultado.

## Shapes

**Regra universal, inegociável e inexorável: zero arcos.** A linguagem ogival está proibida em qualquer superfície do sistema, sem exceção:

- proibida a silhueta de arco ou túmulo — cantos superiores mais arredondados que os inferiores (ex.: `BorderRadius.vertical(top: X, bottom: Y)` com X > Y, ou equivalente em CSS com raios assimétricos por canto);
- proibidos padrões, tramas, molduras, clip paths ou ilustrações em formato de arco, ogiva ou arcada gótica;
- proibidas cápsulas, tiles, cartões ou qualquer contêiner cuja forma remeta a arco.

O permitido: raio uniforme nos quatro cantos, sempre. A única assimetria legítima é funcional, nunca decorativa — a curva exclusiva de base de um painel imersivo que sangra na borda superior da tela. A identidade visual do produto vem de cor, tipografia editorial e composição — nunca de forma geométrica decorativa.

Use `rounded.button` nos botões, `rounded.card` nos blocos de conteúdo e `rounded.modal` em diálogos e painéis sobrepostos, correspondentes a `--radius-button`, `--radius-card` e `--radius-modal`. O raio de 7 px é a baseline derivada do kit; os CTAs visíveis da homepage oficial usam 10 px, mas esse override não foi promovido automaticamente ao produto. Reserve `rounded.pill` (`--radius-pill`) para marcadores curtos. Um estado passivo como “Confirmada” permanece legível como texto e fora da ordem de tabulação. Um filtro com a mesma forma recebe semântica de controle, nome e indicação de seleção.

## Components

Contratos propostos para a primeira implementação. Entradas como `status-success-icon` e `focus-indicator` descrevem partes de um componente. Nelas, `textColor` fornece a cor de desenho do ícone ou do contorno via `currentColor`. Aplique-a ao indicador, preservando a cor do rótulo. O YAML contém as propriedades compartilhadas. O painel do Impeccable traz amostras estáticas para inspeção. [Amostras de componentes](.impeccable/design.json)

| Componente | Composição | Interação e critério de aceite |
|---|---|---|
| Ação primária | `button-primary` com verbo e objeto, como “Confirmar presença”. Ações auxiliares têm menor ênfase. | Use botão nativo para executar e link para navegar. No hover use `button-primary-hover`. Mostre foco por teclado. Durante o envio, mantenha a largura utilizável, informe “Enviando…” e evite envio duplicado. |
| Campo | `field` com rótulo persistente, valor, contorno identificável e ajuda junto ao controle. | Associe `label` e campo. Em erro, preserve o valor, use `aria-invalid` e vincule a explicação via `aria-describedby`. Por exemplo, “Informe a data do ensaio.” |
| Navegação | `navigation` em marinho, nome da unidade e destinos com rótulos. | Sublinhe ou marque o destino atual e use `aria-current="page"`. No menu recolhido, o acionador informa se está expandido. A mudança de unidade atualiza o contexto apresentado. |
| Estado | `status-success` combina texto escuro e ícone verde. Para pendência e erro, escreva o que aconteceu e qual ação cabe à pessoa. | Ao atualizar no mesmo documento, anuncie o resultado com `role="status"`. Ícone redundante fica oculto da árvore de acessibilidade. Respeite redução de movimento para transições opcionais. |
| Item de agenda | `agenda-card` reúne título, data, horário e local. Quando o organizador difere do local, nomeie ambos. | Use título e link descritivos. Na agenda pública, mostre somente informações publicadas para visitantes. Na área do membro, acrescente sua resposta quando houver escala vinculada. |

**Área de toque e foco.** Como decisão do produto, mire 44 × 44 CSS px em ações frequentes no celular. O critério AA de tamanho mínimo usa 24 × 24 CSS px e prevê exceções como espaçamento. O foco deve permanecer visível, inclusive sob barras fixas. Verifique hover, foco, pressionado, indisponível e envio conforme a função de cada controle. [WCAG 2.2, tamanho do alvo](https://www.w3.org/TR/WCAG22/#target-size-minimum) · [Foco não encoberto](https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum)

### Exemplo de ponta a ponta · F10, escala do coral

Para uma atribuição aberta, mostre “Ensaio do coral”, a unidade, a data, o horário e “Aguardando resposta”. Ofereça “Confirmar presença”. A região da resposta mantém o mesmo lugar na tela durante a operação. Use dados fictícios em protótipos e testes.

| Condição | Resposta visível |
|---|---|
| Envio em andamento | “Enviando…” junto à ação. Preserve os detalhes do ensaio. |
| Servidor confirmou, inclusive após repetição | “Presença confirmada”, com o tratamento de sucesso. Uma repetição exibe a resposta gravada. |
| Conexão interrompida após o envio | “Não foi possível verificar sua resposta.” Ofereça consultar a escala ou tentar novamente. |
| Atribuição alterada enquanto a página estava aberta | “A escala mudou. Confira os detalhes antes de responder.” Ofereça “Atualizar escala”. |
| Lista autorizada sem atribuições | “Você não tem escalas neste período.” Se houver filtro ativo, ofereça limpá-lo. |
| Acesso indisponível no contexto atual | Informe o limite de acesso e dê um caminho de volta. Preserve a privacidade de outras unidades em títulos, contadores e mensagens. |

Implemente a confirmação com formulário funcional por teclado e por toque. Se houver atualização parcial, mantenha foco e anúncio do resultado coerentes. O servidor determina a resposta e o acesso a cada atribuição. [Contrato de aplicação do MVP](docs/03-especificacoes/tecnicas/spec-tecnica-arquitetura-alto-nivel-mvp.md)

## Do's and Don'ts

### Antes de entregar uma tela

- Confira se a pessoa identifica sua unidade, o objeto da ação e o estado atual na primeira leitura.
- Siga as referências do componente até os aliases do tema e os primitivos compartilhados. Verifique contraste no fundo real, inclusive no hover e no foco.
- Percorra a tarefa com teclado e em largura estreita. Confira ordem de foco, nomes acessíveis, mensagens anunciadas, texto ampliado e conteúdo longo.
- Exercite sucesso, vazio, erro e recuperação com dados fictícios. Inclua troca de contexto ou conexão instável quando afetarem a tarefa.

### Erros recorrentes a evitar

- Qualquer forma de arco, ogiva ou arcada — silhueta, trama, moldura ou clip path. É proibido sem exceção; veja a regra em Shapes.
- Extrair cores do brasão, aplicar filtros ao arquivo ou reconstruir a assinatura com fontes de interface.
- Usar texto branco em amarelo ou laranja, verde de sucesso para texto pequeno ou a borda sutil como único limite de um campo claro.
- Declarar confirmação local enquanto a resposta do servidor é desconhecida, ou exibir “Nenhum resultado” para uma consulta que falhou.
- Promover uma amostra do painel a token institucional. Uma nova escala, tema escuro ou variante de marca exige finalidade, pares de contraste e registro de origem.
- Referenciar primitivos `--adb-*`, caminhos de assets ou o nome da AD Belém em componentes compartilhados. Componentes usam aliases semânticos e slots; o tema/pacote da instância resolve os valores.

**Manutenção.** Se a evidência institucional mudar, atualize a pesquisa e identifique quais papéis semânticos ela afeta. Se a mudança for uma decisão do Koinonia, registre-a como proposta de produto, edite os tokens-fonte, regenere os arquivos derivados e confira a validação. Atualize as receitas e as amostras que usam a decisão e repita os testes dos pares afetados. O histórico de marca e o contrato de implementação têm finalidades distintas.
