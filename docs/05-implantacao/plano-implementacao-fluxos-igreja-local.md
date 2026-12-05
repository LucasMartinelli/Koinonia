# Plano de implementação — fluxos da Igreja local no admin (mock)

> **Data:** 2026-12-05 · **Status:** proposta para execução · **Escopo:** protótipo `projects/admin`, nível Igreja local — base operacional de toda unidade (concepção §2.2)

## 1. Fonte de verdade

| Área | Documento | Estado |
|---|---|---|
| Papéis, concessões, MFA | SPEC-F02 + auditoria §P0-1 | rascunho com pendências (âmbito de `LIDER`, D-0032) |
| Cadastro de pessoas | SPEC-F03 | pronta para implementar |
| Coletivos e vínculos | SPEC-F09 | pronta — peça destravadora |
| EBD | SPEC-F11 | pronta — depende de F09 e D-0033 |
| Relatórios | SPEC-F26 | pronta — depende de D-0031 |
| Pastor local, avisos dirigidos, grupos, congresso | auditoria (seções líderes/pastor/EBD) | levantado, sem spec própria — suficiente para mock |
| Escalas (F10), congressos, documentos por tipo | catálogo + auditoria | sem spec local — implementar recorte mínimo e registrar |

**Avaliação honesta:** as specs cobrem bem cargos, perfis, grupos, EBD e lideranças como **modelo**; ainda não cobrem (a) escala como fluxo completo, (b) documentos por tipo, (c) organização de congressos. Para o mock, o levantamento da auditoria basta; para implementação real, essas três specs serão necessárias. Decisões pendentes que bloqueiam fatias: **D-0030** (escopo exato×hierárquico), **D-0031** (catálogo de relatórios), **D-0032** (MFA de líder), **D-0033** (caixa de departamento).

## 2. Princípios de execução

1. **Ordem por dependência, não por página** — vínculo antes de escala, escala antes de conflito.
2. **Toda fatia fecha com validação em browser** nos quatro papéis locais (secretaria, tesouraria, líder, pastor).
3. **Capabilities dirigem a UI** — nada de perfil hard-coded nas telas novas; o mock aproxima o contrato de capabilities efetivas do backend.
4. **Corrigir antes de construir** — os P0 do mock entram primeiro, senão as telas novas herdam o erro.
5. Cada fatia encerrada atualiza a auditoria/spec correspondente com o que a implementação revelar.

## 3. Fatias

### F0 — Correções estruturais do mock (pré-requisito) — ✅ concluída em 2026-12-05
- Revogação por papel em Acessos (P0-1): cada concessão avalia papel×unidade×abrangência — fim do botão genérico.
- `AC-01` e demais divergências de fixtures restantes; copy de status (`substituicao`→"substituição").
- **Saída:** auditoria P0-1/P0-2 fechados no mock.

### F1 — Vínculos e coletivos (SPEC-F09) — ✅ concluída em 2026-12-05
- Entidade de vínculo (participação/matrícula) substituindo contagens; liderança como nomeação tipada; páginas de grupo com composição real; gestão de vínculos pela secretaria; elegibilidade com aviso não bloqueante.
- **Saída:** substituição e avisos passam a usar participantes reais; base de F2/F4.

### F2 — Escalas corretas (recorte local de F10)
- Candidatos a substituição por vínculo do coletivo; atribuição coletiva do grupo no culto (rodízio); conflito de horário por pessoa; recusa com motivo e trilha.
- **Saída:** fluxo de líder completo e correto — o que a auditoria não pôde validar na primeira rodada.

### F3 — Pastor e comunicação dirigida (recorte local de M14)
- Superfície do pastor consolidada; ciência individual simulada; avisos a participantes por vínculo real (não estimativa); catálogo de audiências completo.
- **Saída:** pastor opera a igreja de ponta a ponta no protótipo.

### F4 — EBD (SPEC-F11)
- Salas, superintendência, professores, matrícula/chamada simplificada, escala interna, ciclo trimestral com pedido de revistas — caixa **somente se D-0033 estiver decidida**; caso contrário, caixa fora e pendência explícita na tela.
- **Saída:** fluxo dominical de EBD validável.

### F5 — Cadastro wizard (SPEC-F03)
- Wizard único com deduplicação orientada, integrado à pré-habilitação; substitui o "Nova pessoa" simplista.
- **Saída:** P1-8 da auditoria fechado.

### F6 — Tesouraria: fechar o ciclo (depende de D-0030)
- Devolução com motivo na máquina de estados; estorno; comprovantes; data de lançamento retroativa.
- **Saída:** P0-3 fechado no mock; espelha o que o backend precisará implementar.

### F7 — Relatórios operacionais locais (SPEC-F26, primeira fatia; depende de D-0031)
- Catálogo por competência com 3–5 relatórios locais emitíveis (rol, cadastros incompletos, frequência de escalas, livro-caixa) com parâmetros e exportação simulada auditável.
- **Saída:** secretaria local ganha relatórios; emissão formal existe como conceito.

### F8 — Documentos por tipo (recorte local de F06)
- Matriz documental mínima: o que a secretaria local emite; artefato simulado com numeração e trilha.
- **Saída:** P1-6 fechado para o nível local.

## 4. Sequência e dependências

```
F0 → F1 → F2 → F3 → F4 → F5 → F7
              ↘ F6 (quando D-0030 decidir)   F8 independente após F1
```

F4 e F5 podem trocar de ordem se a prioridade de produto preferir cadastro antes de EBD. F7/F8 dependem de decisões, não de código.

## 5. Decisões que o usuário precisa tomar para destravar

| Decisão | Bloqueia | Pergunta em uma linha |
|---|---|---|
| D-0030 | F6 | leitura operacional é exata ou hierárquica? existe lançamento "em nome de"? |
| D-0031 | F7 | quais relatórios cada nível emite? |
| D-0032 | F2/F3 | quais ações de líder exigem MFA? |
| D-0033 | F4 | caixa de grupo entra na plataforma? |
| âmbito de `LIDER` (SPEC-F02) | F1/F4 | concessão por departamento, por coletivo ou ambos? |
| visibilidade de frequência (SPEC-F11 §4) | F4 | quem vê faltas individuais fora do recorte pastoral? |

## 6. Critério de encerramento da etapa

A Igreja local está implementada no mock quando as quatro personas completam suas jornadas principais sem divergência com as specs — validado em browser e registrado na auditoria como rodada de verificação final.
