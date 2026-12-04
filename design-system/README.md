# Design system do Koinonia

Use este pacote para aplicar a identidade de uma instância ministerial do Koinonia na gestão das igrejas, na área do membro e na agenda pública. A AD Belém é a primeira instância e o tema de referência. Ele distribui 69 tokens compartilhados e 17 papéis de cor do tema claro. O CSS funciona diretamente no navegador, inclusive em páginas renderizadas pelo servidor. O módulo TypeScript atende consumidores que precisam dos valores resolvidos. O módulo Dart alimenta o tema do app Flutter de membros.

**Para implementar uma tela**, leia as receitas do componente e importe o CSS gerado. **Para alterar um token**, edite os JSONs em `themes/`, gere os artefatos e execute a verificação. A pesquisa guarda a origem dos valores e as pendências com a instituição. [Receitas de componentes e estados](../DESIGN.md#components) · [Pesquisa visual, seção 8](../design/official-tokens.md)

## Núcleo visual e temas por ministério

O produto não deve ter um design system diferente por ministério. Ele deve ter um contrato visual comum e pacotes de marca por instância. Componentes consomem apenas tokens neutros e aliases semânticos `--color-*`; nunca consomem primitivos de marca como `--adb-*` diretamente. Assim, outro ministério pode trocar paleta, tipografia, nome exibido e assets sem reescrever telas.

Na organização atual, `tokens.shared.json` reúne tokens estruturais, a tipografia derivada do tema Belém e primitivos `--adb-*`. Trate tipografia de marca e primitivos `--adb-*` como parte do tema da primeira instância, não como núcleo universal. Antes de adicionar outro ministério, separar fisicamente os primitivos de marca por instância e generalizar o gerador/validador: hoje o contrato e a validação esperam aliases `var(--adb-…)`, o que é uma adaptação específica do Belém.

## Mapa dos arquivos

| Arquivo | Quando abrir |
|---|---|
| [tokens.contract.json](tokens.contract.json) | Consultar os nomes públicos e o tipo de valor de cada um. Atualizar ao adicionar, remover ou renomear um token. |
| [themes/tokens.shared.json](themes/tokens.shared.json) | Editar primitivos, famílias, escala tipográfica, raios, espaço, layout, sombra, movimento ou ordem das camadas. Separar tokens estruturais de tokens de marca da instância quando o pacote for generalizado. |
| [themes/tokens.light.json](themes/tokens.light.json) | Escolher qual primitivo representa ação, superfície, texto, foco ou estado no tema claro da AD Belém. Um novo ministério deve resolver os mesmos papéis com seus próprios primitivos. |
| [exports/tokens.core.css](exports/tokens.core.css) | Importar a distribuição web com as custom properties no `:root`. |
| [exports/tokens.ts](exports/tokens.ts) | Consultar valores resolvidos ou obter uma referência CSS com nome verificado por TypeScript. |
| [exports/tokens.dart](exports/tokens.dart) | Valores resolvidos em Dart puro para o app Flutter. A cópia de consumo vive em `projects/mobile/packages/kds/lib/src/gen/`; ambas são geradas e verificadas juntas. Primitivos `--adb-*` não são exportados — apenas aliases semânticos e tokens estruturais. |
| [DESIGN.md](../DESIGN.md) | Consultar a especificação portátil para agentes, a escolha de ativos de marca e o comportamento dos componentes. |
| [scripts/validate-tokens.mjs](scripts/validate-tokens.mjs) e [scripts/tokens.mjs](scripts/tokens.mjs) | Consultar os tipos aceitos, os pares de contraste e a geração dos artefatos. |
| [primeng/koinonia-primeng.ts](primeng/koinonia-primeng.ts) | Adapter central que traduz aliases semânticos `--color-*` para o preset Aura do PrimeNG. Não deve conter hex nem primitivos `--adb-*`. |

## Comandos

A partir da raiz do repositório, com Node.js 22 e npm. Os comandos usam apenas a biblioteca padrão do Node e funcionam sem instalar dependências.

```sh
npm run tokens:validate  # Verifica contrato, valores, aliases e contraste
npm run tokens:generate  # Atualiza CSS, TypeScript e o bloco de tokens do DESIGN.md
npm run tokens:check     # Repete a validação e acusa artefatos ausentes ou desatualizados
```

## Consumo em CSS

A partir de uma folha de estilos na raiz, o exemplo abaixo usa os mesmos papéis que a receita de “Confirmar presença”. No backoffice Angular, importe a distribuição CSS nos estilos globais e conecte os aliases semânticos ao preset do PrimeNG por um adapter central de tokens. Para o app Flutter e seu eventual build web, use os valores de origem em `themes/` para configurar o tema em Dart.

```css
@import "./design-system/exports/tokens.core.css";

.confirmar-presenca {
  color: var(--color-text-inverse);
  background-color: var(--color-brand-primary);
  border: 0;
  border-radius: var(--radius-button);
  min-block-size: 44px;
  min-inline-size: 44px;
  padding: var(--space-2) var(--space-4);
  font-family: var(--font-family-display);
  font-size: var(--font-size-label-md);
  font-weight: var(--font-weight-label);
}

.confirmar-presenca:hover:enabled,
.confirmar-presenca:active:enabled {
  background-color: var(--color-brand-primary-strong);
}

.confirmar-presenca:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 3px;
}
```

Este exemplo pressupõe uma superfície clara. Sobre marinho, o indicador de foco usa `--color-text-inverse`. A confirmação muda para “Presença confirmada” depois da resposta do servidor. [Contraste e estados do fluxo](../DESIGN.md#components)

## Consumo em TypeScript

Exemplo com um módulo consumidor na raiz do repositório. `tokens.light` oferece cores em hexadecimal para APIs que esperam uma cor concreta. `cssVar()` retorna a expressão apropriada para estilos no DOM. `tokens.shared` preserva unidades e listas de famílias como strings CSS.

```ts
import { cssVar, tokens, type TokenName } from "./design-system/exports/tokens";

const corDaAcao: TokenName = "--color-brand-primary";
const fundoDoBotao = cssVar(corDaAcao);        // "var(--color-brand-primary)"
const tintaParaCanvas = tokens.light[corDaAcao]; // "#005AAA"
const raioDoBotao = tokens.shared["--radius-button"]; // "7px"
```

## Consumo em Dart (Flutter)

O app de membros em `projects/mobile` consome os valores por meio do pacote `kds`, que monta o `ThemeData` e o `ThemeExtension` semântico a partir deles. As conversões aplicadas na geração: `rem × 16 = px` CSS; px CSS vira logical pixel; cores viram ARGB hexadecimal; durações viram milissegundos inteiros. Não edite os arquivos gerados — altere os JSONs em `themes/` e rode `npm run tokens:generate`.

```dart
// Dentro do pacote kds, ao montar o tema da instância:
final primary = Color(KdsColorValues.brandPrimary);        // #005AAA
final raioBotao = KdsRadiusValues.button;                  // 7.0
final duracao = Duration(milliseconds: KdsMotionValues.durationBase);
```

## Como escolher o token

| Necessidade | Token ou família | Regra de uso |
|---|---|---|
| Identificar uma ação | `--color-brand-primary` | O componente escolhe o papel. O tema resolve esse papel em `--adb-blue-600`. |
| Aplicar acento quente de marca | `--color-brand-accent` ou `--color-brand-action-warm` | No tema Belém os dois papéis resolvem em `--adb-orange-500`: o primeiro para marcadores/iconografia, o segundo para CTAs editoriais. O amarelo não é o acento quente principal da interface. |
| Destacar um aviso | `--color-status-warning` + `--color-text-on-accent` | Escreva o motivo do aviso e a ação disponível. O tema resolve esse papel em `--adb-yellow-500`. |
| Identificar sucesso | `--color-status-success` | Use no ícone sobre branco. Escreva “Presença confirmada” em `--color-text-primary`. |
| Separar controles | `--color-border-subtle`, `--color-text-secondary` | O primeiro atende a divisores decorativos. Use o segundo quando a borda identificar o campo. |
| Organizar conteúdo | `--space-*`, `--layout-*`, `--radius-*` | Use a escala para as distâncias e `--space-widget-gap` entre grupos. Nos media queries use os valores do contrato, pois `var()` não se aplica à condição de largura. |
| Dar retorno visual | `--motion-duration-*`, `--motion-ease-standard` | Use transições breves para mudanças de estado. Respeite `prefers-reduced-motion`. |
| Sobrepor uma região | `--shadow-*`, `--z-*` | Cartões comuns ficam planos. Use as camadas de cabeçalho, diálogo e aviso conforme a função. |
| Aplicar o brasão | Arquivo da variante apropriada | As famílias `--adb-crest-*` e `--adb-modern-*` registram cores da arte. Preserve as cores do arquivo original. [Inventário de marca](../design/referencias-assets/FONTES.md) |

A seção 8 da pesquisa especifica o tema claro da AD Belém. A faixa marinho é uma superfície desse tema. Uma futura variante escura, identidade de unidade ou tema de outro ministério depende de uma paleta própria, da definição dos mesmos papéis semânticos, de assets autorizados e da validação dos componentes.

## Alteração e verificação

1. Identifique se a mudança é de valor, significado ou comportamento. Por exemplo, para ajustar a cor de um aviso, edite o alias `--color-status-warning` no tema. Para mudar quando o aviso aparece, edite a receita do componente.
2. Ao criar uma chave, declare seu nome e tipo no contrato e seu valor no JSON correspondente. Os nomes seguem a seção 8 da pesquisa. Os quatro tamanhos tipográficos são expressos em `rem` com base de conversão de 16 px.
3. Rode `npm run tokens:generate`. A geração valida os dados antes da escrita e preserva as receitas e a prosa do guia. Mantenha os artefatos gerados junto dos JSONs no controle de versão.
4. Rode `npm run tokens:check`. O comando pode ser usado em CI ou por um agente sem modificar arquivos. Se a mudança afetar exemplos ou pares de cores, revise também as amostras do Impeccable, as razões numéricas documentadas e a tela com teclado e viewport estreito.

Para criar o tema de outro ministério, primeiro evolua o pipeline para pacotes com namespace próprio por instância. Depois adicione primitivos e assets autorizados, resolva os mesmos aliases semânticos, valide contraste e execute uma tela de regressão visual com nomes longos, brasão diferente e conteúdo real de exemplo. Não copie o tema Belém apenas trocando hexadecimais soltos nos componentes.

A validação rejeita chaves ausentes ou extras, duplicação de nomes no contrato, valores fora do formato e aliases sem primitivo de cor. Nos pares usados pelo produto, exige 4,5:1 para texto comum e 3:1 para foco ou ícone informativo. A verificação de sincronização compara integralmente os dois exports e a região gerada do guia.
