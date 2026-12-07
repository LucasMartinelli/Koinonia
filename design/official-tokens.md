# Tokens visuais observados — Assembleia de Deus Ministério do Belém em São Paulo

> **Escopo:** Igreja Evangélica Assembleia de Deus em São Paulo — Ministério do Belém (`ad.org.br`), incluindo Sede, app ADBELEMSP, Rádio AD FM/AD Belém FM e TV AD Belém.  
> **Data da pesquisa/extração:** 2 de dezembro de 2026.  
> **Status:** documento de evidências e engenharia reversa de materiais públicos. **Não é um manual oficial de marca.**  
> **Nota técnica:** os hexadecimais abaixo estão em sRGB. Não foram encontrados valores CMYK/Pantone públicos específicos do ministério.

## 1. Conclusão executiva

1. **Não foi encontrado, publicamente, um brand book/manual oficial específico do Ministério do Belém em São Paulo** com valores cromáticos, tipografia e regras normativas.
2. A evidência digital mais forte é o CSS oficial do site `ad.org.br`, que declara um sistema Elementor com:
   - azul institucional `#005AAA`;
   - azul-marinho profundo `#0F2E5A`;
   - amarelo `#F8C200`;
   - laranja `#EB8747`;
   - neutros `#343132`, `#D3D4D6` e `#F5F7FA`;
   - Montserrat para títulos/acentos e Nunito para textos/ações no kit Elementor.
   - na renderização atual da homepage, o laranja é o acento quente efetivamente visível; o amarelo permanece declarado no kit, mas aparece sobretudo em fallback/hover.
3. Há **duas famílias visuais de brasão em circulação oficial**: uma versão clássica/linear usada no site e uma versão modernizada com igreja/palmeiras usada no app. Ambas compartilham escudo, pomba, chama, espada, “AD” e faixa inferior, mas têm geometria, acabamento e cores diferentes.
4. Na versão clássica flat 2024, as cores mais frequentes extraídas incluem cinza-claro `#E6E7E8`, grafite `#353535`, laranja `#F98026`, azul `#038DFF`/`#26A9E0`, vermelho `#A31721`, verde `#008F47` e dourados `#E09E2D`/`#FFC20D`. Na versão moderna, os equivalentes mudam para valores como `#D0D1D3`, `#272525`, `#DFA669`, `#64A9DF`, `#843034`, `#4C8F4D` e `#F0C231`.
5. Há **inconsistências reais entre mídias oficiais**: o brasão rasterizado usa azuis diferentes em versões distintas; o site usa laranja e azul diferentes dos pixels do brasão; peças impressas usam uma paleta editorial mais suave. Portanto, **não misture pixels do brasão com tokens digitais como se fossem uma única paleta normativa**.
6. Para produto digital, a recomendação segura é usar a camada semântica derivada na seção 8, mantendo o brasão somente como asset, sem recolorir.

## 2. Hierarquia e limites das fontes

| Prioridade | Fonte | Como usar |
|---|---|---|
| Alta | Site oficial `ad.org.br`, CSS oficial e biblioteca de mídia WordPress | Tokens digitais observáveis e assets oficiais |
| Alta/média | App oficial ADBELEMSP e assets institucionais publicados pelo próprio domínio | Evidência de aplicação da marca em produto digital |
| Média | Jornal AD Belém em PDF hospedado no domínio oficial | Evidência editorial/impressa, não necessariamente sistema de marca |
| Média/baixa | Artigos oficiais sobre comunicação e história | Contexto institucional |
| Baixa | Repositórios de logos de terceiros e trabalhos acadêmicos | Contexto auxiliar; não tratar como norma |
| Excluída como autoridade desta marca | CADB, ADMSP/Ministério de São Paulo e igreja em Belém-PA | Entidades/marcas diferentes; úteis apenas para não confundir escopo |

### Alerta de desambiguação

- **Assembleia de Deus em Belém-PA** é outra instituição/origem histórica; não é o Ministério do Belém em São Paulo.
- **ADMSP / Ministério de São Paulo** não é automaticamente o Ministério do Belém em São Paulo.
- **CADB — Convenção da Assembleia de Deus no Brasil** possui manual próprio público (`portalcadb.com.br`), mas isso **não comprova** que suas cores/fontes sejam as cores/fontes do Ministério do Belém-SP.
- **CGADB** é contexto denominacional nacional, não substituto do manual específico do ministério.

## 3. Inventário de assets oficiais encontrados

Arquivos hospedados no domínio oficial e/ou espelhados no repositório:

| Asset | Fonte pública | Observação |
|---|---|---|
| Brasão clássico flat 2024 | `https://ad.org.br/wp-content/uploads/2024/03/Logo-AD-Belem-2024-Chapado.png` | 1001×1000; versão chapada/simplificada, com arquitetura em linhas |
| Lockup horizontal do site | `https://ad.org.br/wp-content/uploads/2024/03/Logo-AD-Belem-Horizontal-Site_Prancheta-1.webp` | 2500×1052; brasão clássico + tipografia/elementos horizontais |
| Versão monocromática | `https://ad.org.br/wp-content/uploads/2024/03/Logo-AD-Belem-2024-Mono-01.png` | 4001×4000; tinta escura `#1D1D1B` |
| Versão negativa | `https://ad.org.br/wp-content/uploads/2023/01/AD-Belem_Logo_negativo@4x-8.png` | 647×757; variante branca para fundos escuros |
| Versão clássica antiga/full color | `https://ad.org.br/wp-content/uploads/2023/12/Logo-AD-Belem-Logo-01.png` | 1000×1000; mantém gradientes e azul `#26A9E0` |
| Brasão moderno com igreja/palmeiras | `https://ad.org.br/wp-content/uploads/2022/06/Logo_AD-Belem_Banner_Site.png` | 1080×1080; acabamento em gradiente; usado como referência visual do app |
| Ícone oficial do app ADBELEMSP | Apple App Store/CDN `mzstatic.com` | 1024×1024; brasão moderno sobre gradiente ciano/azul com cruz |
| Ícone do site | `https://ad.org.br/wp-content/uploads/2024/03/ICON-SITE-ADBELEM.png` | 400×400; aplicação quadrada do brasão |
| Logo TV AD Belém positivo | `https://ad.org.br/wp-content/uploads/2023/01/Logo_TV_AD-Belem_Positivo@4x-8.png` | 1028×1263; submarca de vídeo em branco |
| Arte/tela de TV AD Belém | `https://ad.org.br/wp-content/uploads/2024/03/TV-AD-Belem.png` | 1920×650; roxo-azulado + ciano |
| Logo rádio AD FM 88.7 | `https://ad.org.br/wp-content/uploads/2024/09/PRINCIPAL-Logo-FM-88.7_88.7-Azul-02.png` | 3840×3840; azul `#038DFF`, amarelo `#FFC20D`, branco |
| Logo “AD Belém SP FM 80.9” | `https://ad.org.br/wp-content/uploads/2024/03/Logo_AD-Belem-SP_Principal.png` | 2161×2160; frequência antiga/submarca de rádio, não brasão principal |

Arquivos locais espelhados no projeto ficam em `design/referencias-assets/`, com proveniência adicional em `design/referencias-assets/FONTES.md`. Os principais espelhos foram conferidos byte a byte contra as URLs oficiais na data da coleta. Os mais relevantes são:

- `design/referencias-assets/logo-ad-belem-2024-chapado.png`
- `design/referencias-assets/logo-ad-belem-2024-mono.png`
- `design/referencias-assets/logo-ad-belem-negativo-4x.png`
- `design/referencias-assets/logo-ad-belem-horizontal-site.webp`
- `design/referencias-assets/logo-ad-belem-moderno.png`
- `design/referencias-assets/app-icon-adbelemsp-1024.png`
- `design/referencias-assets/logo-adfm-887-azul.png`
- `design/referencias-assets/logo-tv-ad-belem-positivo-4x.png`

## 4. Tokens digitais declarados no site oficial

A fonte primária é o CSS combinado do Elementor/WordPress usado pela homepage oficial. Os nomes com hash são nomes internos do Elementor; no Koinonia, use nomes semânticos, não os hashes.

| Token observado | Hex | RGB | Uso observado | Confiança |
|---|---:|---:|---|---|
| `--e-global-color-primary` | `#005AAA` | `0 90 170` | azul institucional; títulos, links/estados de navegação, ícones e acentos | alta |
| `--e-global-color-secondary` | `#343132` | `52 49 50` | neutro escuro; formas, textos e elementos de interface | alta |
| `--e-global-color-text` | `#D3D4D6` | `211 212 214` | cinza claro; usado principalmente em contextos escuros/componentes | alta |
| `--e-global-color-accent` | `#F8C200` | `248 194 0` | amarelo declarado como acento do kit; pouco/não visível no estado normal da homepage, aparecendo sobretudo em fallback/hover | alta |
| `--e-global-color-a233b45` | `#00933C` | `0 147 60` | verde definido no kit; pouco/não usado no CSS atual | alta para existência; baixa para uso |
| `--e-global-color-7cdea5f` | `#EB8747` | `235 135 71` | laranja quente; botões, ícones sociais e CTAs | alta |
| `--e-global-color-ca0d9fb` | `#F5F7FA` | `245 247 250` | superfície clara/fundo alternativo | alta |
| `--e-global-color-782ef3f` | `#0F2E5A` | `15 46 90` | azul-marinho profundo; cabeçalhos, navegação e áreas escuras | alta |

### Implementação CSS relevante

```css
/* Valores observados no kit Elementor público do site oficial */
:root {
  --adb-primary: #005AAA;
  --adb-secondary: #343132;
  --adb-text-light: #D3D4D6;
  --adb-accent-yellow: #F8C200;
  --adb-green: #00933C;
  --adb-orange: #EB8747;
  --adb-surface: #F5F7FA;
  --adb-navy: #0F2E5A;
}
```

### Leitura de uso na homepage — validação em 3 de dezembro de 2026

Nova validação em navegador confirmou os oito valores do kit no `body` da homepage. A varredura dos estilos computados de nós DOM visíveis — sem contar pseudo-elementos nem pixels embutidos em imagens — encontrou 39 nós usando `#EB8747` em `fill`, `background` ou `border` (ícones de contato/oferta, ícones sociais, busca e CTAs) e nenhum nó usando `#F8C200` no estado normal. No CSS combinado, `var(--e-global-color-7cdea5f)` aparece 34 vezes contra 7 usos de `var(--e-global-color-accent)`.

Interpretação: o amarelo é um token declarado do kit e pode aparecer em fallback/hover, mas **o laranja é o acento quente operacional do site**. Em produto, reserve o amarelo a atenção/aviso funcional e detalhes pontuais; não o use como acento de marca genérico.

Outros valores observados no CSS público:

- largura máxima de conteúdo: `1140px`;
- breakpoints Elementor: `1024px` e `767px`;
- espaçamento padrão entre widgets: `20px`;
- raio de botão padrão do kit: `7px`;
- sombra de botão padrão: `0 0 5px 0 rgb(0 0 0 / .5)`;
- botão padrão declarado no kit: fundo `#FFC700`, texto `#0086FD` e hover de texto `#FFF`;
- botões e CTAs reais predominam em laranja, com azul reservado principalmente a navegação/estados; o amarelo aparece sobretudo no botão padrão do kit e em fallback/hover. Como `#0086FD` sobre `#FFC700` tem contraste de apenas cerca de 2,30:1 e branco sobre `#EB8747` falha para texto normal, não copie essas combinações automaticamente para produto.

> **Não usar como marca:** `#1e73be` aparece em CSS de tema/plugins como bbPress/WooCommerce; `#00c05f` também aparece em CSS legado/tema. Eles são ruído de implementação até prova contrária.

## 5. Paleta extraída dos assets oficiais dos brasões

Método: análise de pixels opacos em PNG/WebP oficiais. Percentuais indicam frequência aproximada no arquivo e **não representam proporção oficial de marca**. Bordas anti-aliased e gradientes geram variações adicionais.

### 5.1 Brasão clássico — versão flat/chapada 2024

| Token derivado | Hex | RGB | Evidência/uso visual | Frequência aproximada no flat 2024 |
|---|---:|---:|---|---:|
| `brand.crest.light` | `#E6E7E8` | `230 231 232` | campo claro do escudo | 26,35% |
| `brand.crest.charcoal` | `#353535` | `53 53 53` | quadrantes escuros, contornos e letras | 22,50% |
| `brand.crest.orange` | `#F98026` | `249 128 38` | faixa/fita na versão chapada | 16,08% |
| `brand.white` | `#FFFFFF` | `255 255 255` | pomba, chama interna e versão negativa | 8,52% |
| `brand.crest.blue` | `#038DFF` | `3 141 255` | quadrante/fachada na versão chapada | 4,53% |
| `brand.crest.red` | `#A31721` | `163 23 33` | letras “AD”/acentos vermelhos | 3,43% |
| `brand.crest.gold` | `#E09E2D` | `224 158 45` | detalhes dourados/espada | 2,76% |
| `brand.crest.green` | `#008F47` | `0 143 71` | faixas/elementos verdes | 1,97% |
| `brand.crest.yellow` | `#FFC20D` | `255 194 13` | faixas/elementos amarelos | 1,86% |
| `brand.crest.bronze` | `#A86402` | `168 100 2` | sombras/detalhes metálicos | 1,69% |
| `brand.flame.yellow` | `#FBED1D` | `251 237 29` | núcleo/acento da chama | baixa |
| `brand.flame.red` | `#D64012` | `214 64 18` | acento quente da chama | baixa |
| `brand.ink` | `#1D1D1B` | `29 29 27` | versão monocromática oficial | — |
| `brand.crest.cyan.legacy` | `#26A9E0` | `38 169 224` | azul da versão antiga/horizontal com gradientes | — |

### 5.2 Brasão moderno — igreja/palmeiras usado no app

A versão moderna usa acabamento menos “chapado” e mais próximo de ilustração digital. Cores exatas dominantes extraídas de `logo-ad-belem-moderno.png`:

| Token derivado | Hex | RGB | Evidência/uso visual | Frequência aproximada |
|---|---:|---:|---|---:|
| `brand.modern.light` | `#D0D1D3` | `208 209 211` | campo claro do escudo | 26,48% |
| `brand.modern.charcoal` | `#272525` | `39 37 37` | áreas escuras, silhuetas e contornos | 18,38% |
| `brand.white` | `#FFFFFF` | `255 255 255` | pomba/acentos claros | 8,58% |
| `brand.modern.blue` | `#64A9DF` | `100 169 223` | céu/fundo da fachada | 4,13% |
| `brand.modern.red` | `#843034` | `132 48 52` | letras “AD” | 3,41% |
| `brand.modern.gold` | `#E7A830` | `231 168 48` | espada/detalhes dourados | 2,70% |
| `brand.modern.tan` | `#DFA669` | `223 166 105` | faixa inferior/fita | 2,69% |
| `brand.modern.black` | `#0C0C0C` | `12 12 12` | sombras/silhueta de árvores e fachada | 2,38% |
| `brand.modern.green` | `#4C8F4D` | `76 143 77` | faixa verde | 1,94% |
| `brand.modern.yellow` | `#F0C231` | `240 194 49` | faixa amarela | 1,86% |

Como a arte contém gradientes e sombras, há muitas variantes próximas de `#DFA669` no arquivo. Para reprodução fiel, use o asset original; para UI, não converta todos esses tons em tokens operacionais.

### Diferenças importantes entre versões

- A versão **clássica 2024 chapada** simplifica gradientes e usa `#F98026` + `#038DFF` com grande intensidade.
- A versão **horizontal do site** usa o brasão clássico com acabamento/gradientes mais próximos da versão antiga, incluindo `#26A9E0`.
- A versão **moderna** troca a arquitetura linear por uma igreja com palmeiras e entorno em silhueta, usa vermelho/azul/verde menos saturados e aplica uma faixa inferior bege/dourada em vez do laranja chapado.
- O ícone do app usa o brasão moderno sobre fundo azul/ciano em gradiente, com cores dominantes próximas de `#0089D8`, `#26A9E0` e ciano `#14C7F8`; isso é uma aplicação, não um token publicado.
- A versão monocromática usa `#1D1D1B`; a negativa usa branco puro.

## 6. Evidências de submarcas e aplicações

### Rádio AD FM / AD Belém FM

Arquivos oficiais de rádio são dominados por:

| Cor | Hex | Uso observado |
|---|---:|---|
| azul vivo | `#038DFF` | base/lettering principal |
| amarelo dourado | `#FFC20D` | frequência/números e acentos |
| branco | `#FFFFFF` | contraste interno |

Interpretação: a rádio aproxima a marca institucional de um sistema azul+amarelo mais simples, legível em pequenos formatos.

### TV AD Belém

A peça `TV-AD-Belem.png` usa predominantemente:

| Cor aproximada | Hex | Uso observado |
|---|---:|---|
| roxo-azulado profundo | `#444586` / `#464485` | fundo/identidade da faixa |
| ciano | `#1FACE4` / `#2DC0EB` | brilho/elementos gráficos |
| branco | `#FFFFFF` | logotipo/contraste |

O avatar e banner do canal oficial de YouTube, espelhados em `design/referencias-assets/`, corroboram essa mesma família visual: `#1FACE4` no avatar e `#464485`/`#2DC0EB` no banner. O site `tvadbelem.com.br` estava em página de “em breve/manutenção” durante a coleta; não há tokens CSS públicos suficientes para tratá-la como sistema digital validado.

### Jornal AD Belém — evidência impressa/editorial

PDF observado: `JORNAL_AD_BELEM_AGOSTO2026-site.pdf`, hospedado em `ad.org.br`.

Cores amostradas na capa renderizada — **aproximadas**, porque dependem de rasterização/perfil de cor:

| Amostra | Hex aproximado | Contexto |
|---|---:|---|
| azul do masthead | `#549EC9` | bloco superior/título |
| dourado suave | `#EBBB54` | acentos do masthead |
| azul editorial do rodapé | `#4F74A9` | barra inferior |
| preto | `#000000` | grandes áreas editoriais |
| quase branco | `#FEFCFB` | papel/fundo |

Fontes embutidas detectadas no PDF:

- Anton;
- Poppins Medium Italic e Light Italic;
- Times family;
- Minion Pro;
- Arial Narrow / Bold / Bold Italic;
- adelia;
- Hiragino Kaku Gothic Std W8.

Essas fontes parecem escolhas editoriais/de produção gráfica e **não devem ser tratadas como tipografia oficial do ministério** sem confirmação.

## 7. Tipografia digital observada

### Declarada no kit Elementor oficial

| Papel | Família | Tamanho base | Peso | Evidência |
|---|---|---:|---:|---|
| título principal | Montserrat | `47px` | `600` | `--e-global-typography-primary-*` |
| título secundário | Montserrat | `19px` | `600` | `--e-global-typography-secondary-*` |
| texto | Nunito | `15px` | `500` | `--e-global-typography-text-*` |
| acento/labels | Montserrat | `15px` | `600` | `--e-global-typography-accent-*` |

### Observações de implementação

- O tema legado também referencia Open Sans para corpo e Ubuntu em alguns campos/componentes; isso indica composição histórica do WordPress/tema, não necessariamente diretriz de marca.
- No CSS/HTML capturados, Montserrat, Open Sans e Ubuntu são declaradas em `font-family`, mas não foi encontrado `@font-face` nem stylesheet de webfont correspondente para elas. A única família textual com `@font-face` identificada no CSS foi Nunito, vinda do plugin GDPR; os demais eram fontes de ícones. Assim, parte da composição tipográfica pode depender de fontes instaladas localmente ou cair em fallback. **Antes de implementar, trate Montserrat+Nunito como intenção declarada, não como renderização garantida do site atual.**
- Não há evidência pública suficiente para identificar a “fonte do logotipo”. As letras do brasão/lockup devem ser tratadas como arte vetorial finalizada; não recriar digitando por cima.

## 8. Camada semântica proposta para o Koinonia

> **Importante:** esta seção é uma **proposta derivada** das evidências públicas, criada para produto digital. Ela não deve ser apresentada como token oficial publicado pela igreja. Estes tokens formam o tema da instância AD Belém: os primitivos `--adb-*` não são universais do Koinonia. Para outro ministério, documentar a nova fonte de marca e criar equivalentes com namespace próprio, preservando os aliases semânticos `--color-*` consumidos pelos componentes.

### 8.1 Primitivos de cor

```css
:root {
  /* Digitais declarados no site oficial */
  --adb-blue-600: #005AAA;
  --adb-navy-900: #0F2E5A;
  --adb-orange-500: #EB8747;
  --adb-yellow-500: #F8C200;
  --adb-green-600: #00933C;
  --adb-neutral-900: #343132;
  --adb-neutral-600: #555555; /* cor de corpo observada no tema legado */
  --adb-neutral-300: #D3D4D6;
  --adb-neutral-50: #F5F7FA;
  --adb-white: #FFFFFF;

  /* Primitivos do brasão clássico: usar com parcimônia e principalmente em contexto institucional */
  --adb-crest-light: #E6E7E8;
  --adb-crest-charcoal: #353535;
  --adb-crest-orange: #F98026;
  --adb-crest-blue: #038DFF;
  --adb-crest-red: #A31721;
  --adb-crest-green: #008F47;
  --adb-crest-gold: #E09E2D;
  --adb-crest-yellow: #FFC20D;
  --adb-ink-900: #1D1D1B;

  /* Primitivos do brasão moderno/app: documentação cromática, não necessariamente tokens de UI */
  --adb-modern-light: #D0D1D3;
  --adb-modern-charcoal: #272525;
  --adb-modern-blue: #64A9DF;
  --adb-modern-red: #843034;
  --adb-modern-green: #4C8F4D;
  --adb-modern-yellow: #F0C231;
  --adb-modern-gold: #E7A830;
  --adb-modern-tan: #DFA669;
}
```

### 8.2 Tokens semânticos — tema claro

```css
:root {
  --color-brand-primary: var(--adb-blue-600);
  --color-brand-primary-strong: var(--adb-navy-900);
  --color-brand-accent: var(--adb-orange-500);
  --color-brand-action-warm: var(--adb-orange-500);

  --color-surface-canvas: var(--adb-white);
  --color-surface-muted: var(--adb-neutral-50);
  --color-surface-inverse: var(--adb-navy-900);

  --color-text-primary: var(--adb-neutral-900);
  --color-text-secondary: var(--adb-neutral-600);
  --color-text-inverse: var(--adb-white);
  --color-text-on-accent: var(--adb-neutral-900);

  --color-border-subtle: var(--adb-neutral-300);
  --color-focus-ring: var(--adb-blue-600);

  --color-status-info: var(--adb-blue-600);
  --color-status-success: var(--adb-green-600);
  --color-status-warning: var(--adb-yellow-500);
  --color-status-danger: var(--adb-crest-red);
}
```

Na AD Belém, `--color-brand-accent` e `--color-brand-action-warm` coincidem propositalmente: o primeiro cobre marcadores, iconografia e realques quentes de marca; o segundo cobre CTAs editoriais. Os nomes permanecem separados porque outro ministério pode precisar distinguir esses papéis. O amarelo `#F8C200` continua disponível como primitivo e como `--color-status-warning`, mas não é o acento quente principal da interface.

**Tema escuro:** não há evidência suficiente para publicar uma escala dark “oficial” ou derivada completa. Se o Koinonia precisar de dark mode, não inverta automaticamente as cores: use o azul-marinho como inspiração de superfície, evite preto puro, reduza a saturação dos acentos quentes e valide contraste em componentes reais. Essa escala deve ser desenhada e aprovada separadamente.

### 8.3 Tokens tipográficos propostos

```css
:root {
  --font-family-display: "Montserrat", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-family-body: "Nunito", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;

  --font-size-display-lg: 47px;
  --font-size-title-md: 19px;
  --font-size-body-md: 15px;
  --font-size-label-md: 15px;

  --font-weight-display: 600;
  --font-weight-title: 600;
  --font-weight-body: 500;
  --font-weight-label: 600;

  --line-height-display: 1;
  --line-height-title: 1.4;
  --line-height-body: 1.5;
}
```

### 8.4 Tokens de forma/layout observados ou derivados

```css
:root {
  /* Layout observado no site oficial: 1140px é o padrão do kit; blocos da homepage ampliam para 1400px */
  --layout-container-max: 1140px;
  --layout-breakpoint-tablet: 1024px;
  --layout-breakpoint-mobile: 767px;
  --space-widget-gap: 20px;

  /* Escala de espaçamento derivada para produto — proposta, não oficial */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;

  /* Raios: 7px é o padrão do kit; CTAs visíveis da homepage usam 10px. Os demais são normalização proposta */
  --radius-button: 7px;
  --radius-card: 10px;
  --radius-pill: 999px;

  /* Sombras: a primeira é observada; as demais são alternativas mais suaves propostas */
  --shadow-control-default: 0 0 5px 0 rgb(0 0 0 / 0.5);
  --shadow-card-proposed: 0 1px 2px rgb(15 46 90 / 0.08), 0 8px 24px rgb(15 46 90 / 0.08);
  --shadow-overlay-proposed: 0 12px 40px rgb(15 46 90 / 0.18);

  /* Motion: não há diretriz pública; valores abaixo são proposta neutra de produto */
  --motion-duration-fast: 120ms;
  --motion-duration-base: 180ms;
  --motion-duration-slow: 280ms;
  --motion-ease-standard: cubic-bezier(0.2, 0, 0.2, 1);

  /* Camadas de interface: proposta operacional, não evidência oficial */
  --z-base: 0;
  --z-sticky: 100;
  --z-header: 200;
  --z-overlay: 400;
  --z-modal: 500;
  --z-toast: 600;
}
```

Os valores `1140px` e `7px` são os padrões declarados pelo kit Elementor, não uma descrição completa da homepage renderizada: blocos da página usam `--content-width:1400px` e os CTAs visíveis medidos em navegador usam raio `10px`. Eles permanecem no design system como baseline de produto até uma decisão visual explícita; não devem ser apresentados como reprodução exata de todos os componentes do site.

Recomendação de produto: usar a sombra oficial apenas como referência histórica. Para interface interna/SaaS, preferir sombras mais suaves e validar visualmente. Tokens de motion e z-index não foram encontrados em fonte oficial; estão aqui apenas para completar a espinha operacional do design system.

## 9. Acessibilidade e contraste

Contrastes calculados com a fórmula WCAG 2.x:

| Combinação | Contraste | Leitura prática |
|---|---:|---|
| branco sobre `#0F2E5A` | 13,47:1 | excelente; AAA para texto normal |
| branco sobre `#005AAA` | 6,90:1 | excelente; AA para texto normal e AAA para texto grande |
| branco sobre `#A31721` | 7,77:1 | excelente |
| branco sobre `#00933C` | 4,01:1 | passa para texto grande; falha AA normal por pouco |
| branco sobre `#008F47` | 4,18:1 | passa para texto grande; falha AA normal |
| branco sobre `#038DFF` | 3,36:1 | apenas texto grande/componentes grandes; evitar corpo pequeno |
| branco sobre `#EB8747` | 2,60:1 | **falha para texto**; não usar como botão com texto branco pequeno |
| branco sobre `#F8C200` | 1,65:1 | falha; usar texto escuro |
| `#343132` sobre `#F8C200` | 7,79:1 | boa combinação para aviso amarelo |
| `#343132` sobre `#EB8747` | 4,96:1 | boa combinação para acento/CTA laranja |
| `#343132` sobre `#F5F7FA` | 11,99:1 | excelente |
| `#0F2E5A` sobre `#F5F7FA` | 12,55:1 | excelente |

### Regras práticas recomendadas

- Botão primário: `#005AAA` com texto branco.
- Acento/CTA quente `#EB8747`: preferir texto escuro `#1D1D1B`/`#343132`; evitar texto branco pequeno.
- Amarelo `#F8C200`: reservar a aviso/atenção funcional ou detalhe pontual, sempre com texto `#343132` ou `#1D1D1B`; não usar como acento de marca genérico.
- Áreas hero/institucionais escuras: `#0F2E5A` com texto branco.
- Verde `#00933C`: usar como ícone/estado ou com texto branco somente em tamanhos grandes; para texto normal, escurecer o verde ou mudar a composição.

## 10. Elementos visuais e simbolismo observado

Elementos comuns claramente visíveis nas duas famílias do brasão:

- formato de escudo/brasão;
- pomba branca;
- chama/fogo;
- fachada de igreja;
- espada/objeto vertical dourado;
- letras “AD”;
- faixas verdes/amarelas;
- faixa inferior com “Ministério do Belém • São Paulo”.

Diferenças visuais relevantes:

- a versão clássica representa a fachada por linhas arquitetônicas simplificadas e usa faixa inferior predominantemente laranja;
- a versão moderna representa uma igreja com palmeiras e silhuetas do entorno, usando sombras e acabamento em gradiente, com faixa inferior bege/dourada;
- o ícone oficial do app coloca o brasão moderno sobre fundo azul/ciano com uma cruz em segundo plano, reforçando a leitura digital/evangelística da aplicação.

Interpretação teológica comum no contexto pentecostal:

- pomba → Espírito Santo/paz/presença divina;
- chama → Pentecostes, avivamento e batismo no Espírito Santo;
- fachada → igreja local;
- espada → frequentemente associada à Palavra de Deus/Espírito em simbologia cristã;
- verde/amarelo → possível referência ao Brasil.

**Ressalva:** não foi localizada uma explicação oficial do Ministério do Belém-SP confirmando cada significado. Trate essas interpretações como inferência contextual, não como doutrina de design publicada.

## 11. Diretrizes provisórias de uso da marca

Como não há manual público específico:

1. Use os arquivos oficiais como estão; **não recolora o brasão**.
2. Não misture a versão clássica e a versão moderna na mesma composição como se fossem logos intercambiáveis; até validação oficial, trate-as como famílias com contextos de uso distintos.
3. Para cabeçalhos institucionais no padrão do site atual, use o lockup horizontal/clássico em fundo claro.
4. Para avatar/ícone de produto digital, a evidência mais próxima é o brasão moderno do app; ainda assim, confirme antes de uso público.
5. Para fundos escuros, use a versão negativa branca oficial quando houver espaço ou necessidade de simplicidade.
6. Para impressão monocromática ou bordas de UI, use a versão monocromática `#1D1D1B`.
7. Evite extrair o brasão do app/ícone quando o lockup horizontal for mais apropriado.
8. Não aplique cores de CADB/ADMSP/CGADB ao brasão do Ministério do Belém.
9. Não assuma licença livre: os assets são públicos na web, mas o uso institucional deve ser autorizado pelo ministério/departamento de comunicação.
10. Até obter regras oficiais de área de proteção/clearspace e tamanho mínimo, não publique esses valores como “oficiais”. Para protótipo interno, valide legibilidade em cada viewport.

## 12. Direção visual resumida para produto

Síntese da linguagem pública observada:

- **Institucional e histórica:** brasão heráldico detalhado, elementos religiosos, tradição pentecostal.
- **Digital contemporânea:** superfícies claras, blocos de azul-marinho, CTAs quentes, tipografia geométrica/humanista.
- **Editorial/impressa:** contraste alto, uso editorial de preto/branco, masthead azul/dourado, fontes variadas por projeto gráfico.
- **Audiovisual/rádio:** ciano/azul vivo, amarelo dourado, brilho e alto contraste para leitura rápida.

Tom recomendado para o Koinonia: **sóbrio, acolhedor, institucional e funcional**, evitando tanto a aparência genérica de template quanto excesso de elementos religiosos decorativos. O brasão deve aparecer como assinatura institucional; a interface deve ser sustentada pelos neutros, azul-marinho e azul primário, com laranja como acento quente controlado e amarelo restrito a atenção/aviso funcional.

Essa direção descreve a instância AD Belém. O núcleo de componentes deve aceitar outra combinação de tokens e assets sem perder acessibilidade, hierarquia ou comportamento; portanto, não transformar azul-marinho, brasão ou tipografia do Belém em dependência obrigatória do produto.

## 13. Pendências de validação com a igreja

Solicitar ao Departamento de Comunicação/relacionamento institucional:

1. manual oficial ou PDF/vetor fonte do brasão;
2. confirmação da hierarquia oficial entre a versão clássica 2024 chapada, a versão clássica com gradientes e a versão moderna com igreja/palmeiras usada no app — inclusive qual edifício cada desenho representa;
3. valores CMYK/Pantone para impressão;
4. regras de área de proteção, tamanho mínimo e fundos permitidos;
5. tipografia oficial/licenciada;
6. autorização de uso para o Koinonia e unidades da igreja;
7. orientação sobre uso conjunto com marcas de rádio, TV e departamentos;
8. confirmação da hierarquia entre o laranja dominante no site e o amarelo declarado no kit/usado pela rádio, incluindo quando cada acento quente deve aparecer.

## 14. Referências

### Fontes primárias/oficiais

1. Homepage oficial — `https://ad.org.br/`
2. CSS combinado/otimizado da homepage oficial, capturado em 2 dez. 2026 — `https://ad.org.br/wp-content/litespeed/css/89096772d3f55c456230c4952d7953a8.css?ver=5f0b0` (hash gerado pelo LiteSpeed Cache; pode mudar, mas contém o bloco `.elementor-kit-5416`)
3. Brasão 2024 chapado — `https://ad.org.br/wp-content/uploads/2024/03/Logo-AD-Belem-2024-Chapado.png`
4. Lockup horizontal — `https://ad.org.br/wp-content/uploads/2024/03/Logo-AD-Belem-Horizontal-Site_Prancheta-1.webp`
5. Versão monocromática — `https://ad.org.br/wp-content/uploads/2024/03/Logo-AD-Belem-2024-Mono-01.png`
6. Versão negativa — `https://ad.org.br/wp-content/uploads/2023/01/AD-Belem_Logo_negativo@4x-8.png`
7. Versão clássica antiga/full color — `https://ad.org.br/wp-content/uploads/2023/12/Logo-AD-Belem-Logo-01.png`
8. Brasão moderno com igreja/palmeiras — `https://ad.org.br/wp-content/uploads/2022/06/Logo_AD-Belem_Banner_Site.png`
9. Ícone do site — `https://ad.org.br/wp-content/uploads/2024/03/ICON-SITE-ADBELEM.png`
10. TV AD Belém positivo — `https://ad.org.br/wp-content/uploads/2023/01/Logo_TV_AD-Belem_Positivo@4x-8.png`
11. Arte TV AD Belém — `https://ad.org.br/wp-content/uploads/2024/03/TV-AD-Belem.png`
12. Logo Rádio AD FM 88.7 — `https://ad.org.br/wp-content/uploads/2024/09/PRINCIPAL-Logo-FM-88.7_88.7-Azul-02.png`
13. Logo AD Belém SP/rádio — `https://ad.org.br/wp-content/uploads/2024/03/Logo_AD-Belem-SP_Principal.png`
14. Jornal AD Belém agosto/2026 — `https://ad.org.br/wp-content/uploads/2026/09/JORNAL_AD_BELEM_AGOSTO2026-site.pdf`
15. TV AD Belém — `https://www.tvadbelem.com.br/`; canal oficial de YouTube indicado pelo próprio site — `https://www.youtube.com/c/tvadbelem`
16. App ADBELEMSP — Apple App Store `https://apps.apple.com/br/app/adbelemsp/id6618158346`, Google Play `https://play.google.com/store/apps/details?id=br.com.adbelemsp`, bundle `br.com.adbelemsp`, versão iOS observada `1.4.32`
17. WordPress Media Library API de `ad.org.br` — usada para confirmar dimensões, datas e slugs dos assets públicos

### Fontes auxiliares/contexto

18. “Ministério do Belém inaugura espaço dedicado à comunicação” — `https://ad.org.br/ministerio-do-belem-inaugura-espaco-dedicado-a-comunicacao/` — evidência da existência de estrutura oficial de comunicação, design gráfico, rádio/TV e mídias sociais.
19. TCC “Símbolos: marcando e personificando um mundo evangélico”, Jennifer Roberta Azevedo Nogueira, Universidade Presbiteriana Mackenzie, 2015 — análise acadêmica de logotipos incluindo IEAD Ministério Belém: `https://jaydesign.com.br/TCC_LogotiposJay_finalizado.pdf` (link público instável/indisponível no momento da coleta).
20. Brands of the World / Seeklogo — repositórios não oficiais com vetores atribuídos a Daniel Marcos Ferreira; usar apenas como pista histórica, não como autoridade.
21. CGADB — `https://cgadb.org.br/` — contexto denominacional.
22. Manual CADB — `https://portalcadb.com.br/wp-content/uploads/2023/12/manualcadb-1.pdf` — **excluído como autoridade desta marca**, pois pertence a outra convenção.

---

**Conclusão operacional:** para o Koinonia, adote inicialmente `#005AAA`, `#0F2E5A`, `#F8C200`, `#EB8747`, `#F5F7FA`, `#343132`, Montserrat e Nunito como base digital; preserve o brasão como asset oficial e trate a paleta multicolorida como patrimônio gráfico, não como sistema de UI. Antes de qualquer entrega externa, valide com a comunicação oficial do Ministério do Belém.
