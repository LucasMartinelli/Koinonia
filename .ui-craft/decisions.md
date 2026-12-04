# Decisões de design — log append-only

## 2026-01 · Mobile: auditoria visual implementada

- **`Kds.interactiveColor(context)` é o papel obrigatório para cor de ação/leitura interativa em primeiro plano.** No tema claro resolve para `primary`; no escuro para `statusInfo` (#64A9DF). Nunca usar `colors.primary` como cor de texto/ícone/link — no dark ele falha contraste (2,6:1). Preenchimento de botão primário continua `primary` com texto inverso (passa 6,9:1).
- **Ouro saturado: no máximo uma área plena por cartão.** Avisos usam tinta (`statusWarning` a 18% alpha) com texto/ícone em `onSurface`; o saturado fica na ogiva da data ou no CTA — nunca nos dois.
- **Visitante não vê navegação de membro** — as abas seriam uma promessa vazia. A área pública se sustenta com o CTA "Entrar" no hero.
- **Selo "Dados fictícios" é overlay global** (`MockBadgeOverlay` no builder do MaterialApp), não do shell — rotas empilhadas (avisos, evento, grupo) também o exibem.
- **`KdsPressable` com `semanticLabel` exclui a semântica dos filhos** — o rótulo precisa ser completo (tipo, título, data, hora, unidade), porque é a única descrição anunciada.
- **Piso tipográfico funcional de 11px** em rótulos lidos (nav, micro-rótulos de tipo). Abreviações de mês de 3 letras podem ficar abaixo disso por serem decorativas.
- **Filtros em fileira horizontal levam rótulo de grupo fixo** ("Tipo", "Unidade") fora da área de rolagem — sem ele, fileiras distintas começando com "Todos" são ambíguas.

## 2026-12-03 · Correção cromática do acento quente

- **O acento quente de marca é o laranja `#EB8747`, não ouro/amarelo.** A regra anterior de “ouro saturado: no máximo uma área plena por cartão” passa a valer para o laranja. O amarelo `#F8C200` permanece apenas em `statusWarning`/atenção funcional, porque a homepage da sede declara ambos os primitivos mas usa laranja nos ícones, contornos e CTAs visíveis.
