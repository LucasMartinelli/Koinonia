# Brief — Koinonia Admin (backoffice mockado)

Superfície: backoffice operacional denso para secretarias, líderes e tesourarias de ministérios das Assembleias de Deus. Arquétipo: dense dashboard (operator tool). Uso longo em telas desktop, com consulta responsiva em tablet/celular.

## Princípios (ordem de resolução de conflito)

1. **Marca institucional primeiro.** Montserrat (display) e Nunito (texto) são a identidade white-label e permanecem; a transformação vem de hierarquia, densidade e mono — não de trocar a família tipográfica da marca. Tokens do design system são a única fonte de cor; nada de hex fora deles.
2. **Dados antes de ornamento.** Operador decide sem rolar: hierarquia de métricas (um herói, suportes neutros), números tabulares à direita, IDs em mono, timestamps legíveis.
3. **Densidade com respiro intencional.** Grade 4/8px, células compactas, chrome fino; whitespace existe para separar grupos, não por decoração.
4. **Movimento micro apenas.** Hover de linha, transições <150ms, nada de reveals em áreas de tabela.
5. **Acessibilidade não é negociável.** Foco visível, teclado completo, contraste — o hardening já feito não pode regredir.
6. **Mock honesto.** Tudo continua explicitamente fictício; visual nunca sugere dado real.

## Knobs

CRAFT_LEVEL = 7 · MOTION_INTENSITY = 3 · VISUAL_DENSITY = 9

## Signature bet

Uma decisão memorável: **hierarquia tipográfica mono-numeral** — IBM Plex Mono para IDs, valores monetários e timestamps com `tabular-nums slashed-zero`, contrastando com o humanismo da Nunito. O cockpit ganha um herói com sparkline em vez de cartões uniformes.

## 6. Learned constraints

- **2026-12-03** — Usar “Igreja” para a unidade local, “Sede Setorial” para a igreja que coordena um setor e “Sede do Ministério” para a sede geral; não usar “templo”, “congregação” ou “comunidade”/“comunitária” na copy. *Why:* esse é o vocabulário institucional da AD Belém; “congregação” é menos usual e os demais termos não são usados.
- **2026-12-03** — Usar o laranja `#EB8747` como acento quente de marca; reservar o amarelo `#F8C200` para aviso/atenção funcional. *Why:* o kit do site declara ambos, mas a homepage da sede usa laranja em ícones, contornos e CTAs e não usa amarelo no estado normal; tratar amarelo como acento genérico afasta o produto da identidade visível da igreja.
- **2026-12-05** — Ícones de chrome (topbar, page-header) são glifos nus na cor de texto secundária, nunca em tile/caixinha tintada; tipografia carrega a hierarquia. Superfícies de chrome são transparentes com hairline quieta (`color-mix` de text-primary ~10%), controles flat sem glow/gradiente/lift. *Why:* o usuário apontou o admin do Enkomenda como referência de UI limpa — lá o tile tintado foi erradicado como assinatura de template de IA mesmo na versão refinada; a sombra elevada e o preenchimento de superfície na topbar liam pesado/template.
