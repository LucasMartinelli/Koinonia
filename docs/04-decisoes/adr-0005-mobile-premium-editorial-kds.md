# ADR-0005 — Member app com identidade Premium Mobile Editorial sobre KDS próprio

> **Status:** aceito como direção técnica para o redesign do protótipo  
> **Data:** 2026-12-03  
> **Escopo:** `projects/mobile`, `packages/kds` e Widgetbook

## Contexto

A especificação mobile pede experiência editorial, imersiva e white-label, sem aparência de template Material ou dashboard. O protótipo já usava tokens oficiais, Riverpod, `go_router` e dados mockados, mas a navegação, cartões, tipografia operacional e composição ainda pareciam um admin móvel. Ao mesmo tempo, o projeto usa Flutter 3.50 com os pacotes extraídos `material_ui`/`cupertino_ui`, o que torna arriscada a adoção imediata de bibliotecas visuais de terceiros acopladas ao Material legado.

## Decisão

Adotar o **KDS próprio como camada visual principal** do member app, usando Material apenas como infraestrutura de input, foco, rolagem e acessibilidade. A linguagem visual passa a ser composta por:

- hero editorial imersivo sem dependência de fotografia;
- navegação flutuante em mobile e rail adaptativa em telas amplas;
- cartões de domínio com hierarquia tipográfica e superfícies tonais;
- listas editoriais com menos cromia e menos containers;
- motion tokens centralizados, feedback de toque e microinterações discretas;
- Phosphor como família iconográfica.

**Forui e Remix/Naked/Mix ficam adiados.** As duas linhas ainda são pré-1.0 e introduziriam um segundo sistema visual ou uma migração de paradigma antes da identidade estar consolidada. A PoC prática mostrou risco adicional de compatibilidade: `phosphor_flutter` 2.1.0 não compila contra Flutter 3.50 porque estende `IconData`, agora final. Para preservar a família sem importar classes incompatíveis, o app usa um shim local (`AppIcons`) que instancia `IconData` diretamente e consome apenas as fontes publicadas pelo pacote.

`flutter_animate` não foi adicionado nesta etapa: as animações necessárias foram implementadas com primitivos nativos (`TweenAnimationBuilder`, `AnimatedContainer`, `AnimatedSwitcher`, `Hero`) para evitar dependência redundante. Rive/Lottie continuam evolução futura, não fundação.

## Consequências

- A identidade pode evoluir sem herdarmos a estética de um kit visual.
- Componentes e padrões precisam ser catalogados no Widgetbook para evitar divergência.
- O shim de ícones deve ser removido se o ecossistema Phosphor publicar versão compatível com Flutter 3.50.
- A ausência de Forui/Remix não é decisão filosófica permanente; deve ser reavaliada quando houver releases estáveis compatíveis.
- Dark mode, motion mais rico e composições avançadas de tablets/web permanecem em fases seguintes.

## Reversibilidade

Moderada. A fronteira de pacotes permanece concentrada no KDS; telas consomem componentes semânticos e tokens. Se Forui, Remix ou outra fundação for adotada futuramente, a migração deve ocorrer dentro do KDS, não espalhada pelas features.

## Adendo de implementação (2026-02) — reconciliação com a especificação

Auditoria de conformidade detectou e a implementação seguinte resolveu os desvios críticos. Decisões registradas:

- **Hero compartilhado namespaced.** Como o `StatefulShellRoute` mantém todas as branches montadas em `IndexedStack`, tags Hero globais por evento colidiam entre branches e abortavam a navegação. A tag passa a ser composta por origem (`home-event-{id}`), o card de agenda abre o detalhe **sem** Hero (a transição compartilhada é um privilégio do hero editorial da home, não de cada item de lista), e deep links sem namespace renderizam sem Hero. Regressão coberta por `test/hero_navigation_test.dart`.
- **`KdsPressable` sobre `FocusableActionDetector`.** A primitiva interativa do KDS é focável, ativável por Enter/Espaço e exibe focus ring visível, mantendo o press-scale. Material/Ink continuam como infraestrutura, conforme a decisão original.
- **Tema escuro antecipado.** A configuração de tenant exigia tema escuro para o seletor de aparência; os tokens dark foram gerados pelo pipeline contrato-first (`tokens.dark.json`, 17 aliases validados por contraste) antes das telas, como a especificação manda. `:root[data-theme="dark"]` é opt-in no CSS e não afeta o admin light-only.
- **Tenant config como fronteira white-label.** Nome institucional, saudação e temas concentram-se em `tenant_config.dart`; artefatos de plataforma (Android label, Info.plist, manifest web, título) não expõem mais o nome interno.
- **Hierarquia tipográfica corrigida.** Títulos operacionais de página desceram para `fontSizeDisplayMd` (32px); a escala display completa fica reservada ao hero e momentos editoriais.
