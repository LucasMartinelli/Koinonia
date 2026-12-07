# Brief — Koinonia Admin (backoffice mockado)

Superfície: backoffice operacional denso para secretarias, líderes e tesourarias de ministérios das Assembleias de Deus. Arquétipo: dense dashboard (operator tool). Uso longo em telas desktop, com consulta responsiva em tablet/celular.

## Princípios (ordem de resolução de conflito)

1. **Marca institucional primeiro.** Montserrat (display) e Nunito (texto) são a identidade white-label e permanecem; a transformação vem de hierarquia, densidade, ritmo e acento quente — não de trocar a família tipográfica da marca. Tokens do design system são a única fonte de cor; nada de hex fora deles.
2. **Dados antes de ornamento.** Operador decide sem rolar: hierarquia de métricas (um herói, suportes neutros), números tabulares à direita, IDs e timestamps legíveis na mesma voz tipográfica humana do produto.
3. **Densidade com respiro intencional.** Grade 4/8px, células compactas, chrome fino; whitespace existe para separar grupos, não por decoração.
4. **Movimento operacional fluido.** Motion é funcional antes de ser decorativo: overlays, transições de página, mudanças de estado e feedbacks usam coreografia curta e padronizada; tabelas densas não ganham reveals repetitivos, mas ganham motion de filtro, inserção, remoção e status.
5. **Acessibilidade não é negociável.** Foco visível, teclado completo, contraste — o hardening já feito não pode regredir.
6. **Mock honesto.** Tudo continua explicitamente fictício; visual nunca sugere dado real.

## Knobs

CRAFT_LEVEL = 7 · MOTION_INTENSITY = 6 · VISUAL_DENSITY = 9

## Signature bet

Uma decisão memorável: **hierarquia operacional humanista** — um cartão-herói com sparkline e números grandes em Montserrat, enquanto IDs, valores monetários e timestamps permanecem em Nunito com `tabular-nums slashed-zero`. O contraste vem de escala, peso e cor da marca, nunca de estética de terminal.

## 6. Learned constraints

- **2026-12-06** — Nunca usar borda destacada como marcador de ênfase ou estado: nada de barra lateral colorida em item de navegação ativo, cartão ou alerta, nem filete de acento em lista. Estado e hierarquia vêm de preenchimento, peso e cor de texto; alertas usam hairline uniforme nos quatro cantos. *Why:* o usuário classificou a borda de destaque como “IA slop” — é a assinatura de template que delata interface gerada sem direção de design.
- **2026-12-06** — Motion do admin opera em intensidade 6 (“fluid operational motion”): transições de página, overlays, feedbacks de estado e números/gráficos são esperados; permanecem proibidos bounce, confete, parallax, cursor magnético, animações infinitas decorativas e stagger amplo em tabelas. *Why:* o usuário pediu explicitamente muito mais motion, mas o backoffice continua denso e operacional — movimento precisa acelerar percepção e orientar mudança de estado, nunca atrasar ação frequente.
- **2026-12-03** — Usar “Igreja” para a unidade local, “Sede Setorial” para a igreja que coordena um setor e “Sede do Ministério” para a sede geral; não usar “templo”, “congregação” ou “comunidade”/“comunitária” na copy. *Why:* esse é o vocabulário institucional da AD Belém; “congregação” é menos usual e os demais termos não são usados.
- **2026-12-03** — Usar o laranja `#EB8747` como acento quente de marca; reservar o amarelo `#F8C200` para aviso/atenção funcional. *Why:* o kit do site declara ambos, mas a homepage da sede usa laranja em ícones, contornos e CTAs e não usa amarelo no estado normal; tratar amarelo como acento genérico afasta o produto da identidade visível da igreja.
- **2026-12-05** — Ícones de chrome (topbar, page-header) são glifos nus na cor de texto secundária, nunca em tile/caixinha tintada; tipografia carrega a hierarquia. Superfícies de chrome são transparentes com hairline quieta (`color-mix` de text-primary ~10%), controles flat sem glow/gradiente/lift. *Why:* o usuário apontou o admin do Enkomenda como referência de UI limpa — lá o tile tintado foi erradicado como assinatura de template de IA mesmo na versão refinada; a sombra elevada e o preenchimento de superfície na topbar liam pesado/template.
- **2026-12-05** — “Chrome transparente” significa continuidade visual com o canvas, não alpha transparente em chrome sticky: topbar e barras que sobrepõem conteúdo rolante usam o próprio token do canvas/muted como fundo opaco; overlays modais são globais e cobrem sidebar/topbar. *Why:* alpha transparente deixa o conteúdo vazar sob a topbar, e overlays renderizados dentro de páginas animadas ficam presos no stacking context local, expondo chrome que deveria estar bloqueado pela camada modal.
- **2026-12-06** — Hierarquia de ações por preenchimento, nunca por escala/brilho: uma única ação sólida por página (a criação principal, com `pi-plus`, sempre a mais à direita no header); outlined para ações secundárias in-page; text para utilitários e ações destrutivas reversíveis; `.header-link` para navegação cruzada; botões de header sempre `size="small"`. *Why:* creation actions oscilavam entre solid e outlined conforme a página, com ícones aleatórios e 44px de altura — chrome denso exige ~36px e uma escalação previsível link→text→outlined→solid, como no admin do Enkomenda.
- **2026-12-06** — Todo token `var(--x)` referenciado precisa existir em `tokens.core.css`/`styles.scss` — a checagem roda no `lint:ui`. Tokens mortos degradam silenciosamente para valor herdado (painel sem borda/fundo, tipografia fora de escala). *Why:* 27 usos mortos (`--color-content`, `--font-size-lg`, `--border-width`, `--radius-md`…) tinham se acumulado em 5 páginas sem erro em build nenhum; o Grupos renderizava painéis invisíveis. A camada de dados operacionais também apontava para a família errada — IDs e datas precisam herdar a voz tipográfica do produto, com `tabular-nums` para alinhamento.
- **2026-12-06** — Nunca usar família tipográfica de terminal no admin nem tratá-la como assinatura de dados: IDs, CPFs, códigos, datas, timestamps e valores monetários ficam em Montserrat/Nunito conforme o contexto, sempre com `tabular-nums slashed-zero` quando houver alinhamento numérico. *Why:* a estética de terminal derruba a percepção de modernidade e afasta o backoffice da identidade calorosa da AD Belém.
