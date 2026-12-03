# ADR-0004 — PrimeNG com adapter de tokens no backoffice

> **Status:** aceito como direção técnica para prototipação, condicionado à regularização da licença PrimeUI  
> **Data:** 2026-12-03  
> **Participantes:** produto e engenharia; validação de licença/contrato pendente  
> **Documentos relacionados:** [ADR-0001](./adr-0001-backoffice-unico-modular.md) · [Arquitetura do MVP](../03-especificacoes/tecnicas/spec-tecnica-arquitetura-alto-nivel-mvp.md) · [Backoffice mockado](../03-especificacoes/tecnicas/spec-tecnica-backoffice-mockado.md) · [Design system](../../design-system/README.md)

## 1. Contexto

O backoffice do Koinonia será denso e operacional: listas de pessoas, filtros, fichas cadastrais, solicitações, documentos, agenda, escalas, tesouraria mockada, relatórios e telas de estrutura. A primeira fatia será 100% mockada, mas deve usar componentes e contratos próximos dos que serão mantidos na implementação real.

A direção anterior da documentação era usar **Angular Material + CDK**. Ao estudar o projeto irmão Enkomenda, especialmente `projects/admin`, verificou-se que ele já usa **Angular + PrimeNG** com uma arquitetura de temas relevante para o Koinonia: um adapter central traduz tokens semânticos CSS para o preset do PrimeNG, sem cores hardcoded nos componentes. O admin também usa wrappers e lint para impedir customizações dispersas.

O Koinonia tem uma restrição adicional: é white-label por ministério. Componentes compartilhados não podem consumir primitivos `--adb-*` diretamente. Eles precisam consumir aliases semânticos `--color-*`, que serão resolvidos pelo pacote de tema da instância. Além disso, PrimeNG 22 é distribuído como produto comercial PrimeUI e exige chave de licença válida; a Community License pode atender organizações sem fins lucrativos ou pequenas organizações elegíveis, mas requer confirmação e renovação anual.

## 2. Decisão

Adotar **PrimeNG com preset Aura e adapter próprio de tokens** como biblioteca de UI do backoffice Angular do Koinonia.

A implementação deve seguir estas regras:

1. Criar um adapter central em `design-system/primeng/koinonia-primeng.ts` — ou caminho equivalente quando o projeto for criado — responsável por mapear os aliases semânticos `--color-*` e tokens estruturais do Koinonia para os tokens do PrimeNG.
2. O adapter deve usar somente referências CSS como `var(--color-brand-primary)`. Ele não pode conter hexadecimais nem referenciar primitivos `--adb-*`.
3. Os componentes compartilhados devem consumir aliases semânticos e wrappers do Koinonia; telas não devem customizar PrimeNG diretamente com CSS global, `::ng-deep` ou `!important`.
4. Criar wrappers finos para os componentes mais usados, começando por botão, campo de formulário, select, data, tabela, diálogo, tag/status e estado vazio.
5. Declarar explicitamente `primeng`, `@primeuix/themes` e demais dependências usadas pelo adapter; não depender de dependência transitiva.
6. Usar lint/convenções para bloquear hex hardcoded, uso cru de botões PrimeNG fora do wrapper e crescimento de overrides locais.
7. Antes da Fase 0 instalar ou publicar código com PrimeNG, obter e configurar uma chave PrimeUI válida ou reverter para o fallback registrado neste ADR. Nenhum build demonstrável ou deploy deve exibir aviso de licença.

## 3. Alternativas consideradas

| Alternativa | Benefícios | Custos/riscos | Motivo da escolha/rejeição |
|---|---|---|---|
| **A. PrimeNG + adapter de tokens** | Componentes ricos para tabelas, filtros, formulários, dialogs e navegação; theming por CSS variables; arquitetura já validada no admin da Enkomenda; boa velocidade para backoffice denso | Licença PrimeUI comercial/comunitária, chave obrigatória e renovação de elegibilidade; risco de visual genérico se os componentes forem usados sem wrappers; dependência de terceiro maior que CDK | Escolhida, condicionada à licença. O ganho de produtividade é significativo e o adapter preserva a independência visual por ministério |
| **B. Angular Material + CDK** | Licença permissiva, acessibilidade forte, integração Angular madura, CDK excelente para comportamentos customizados | Data table e densidade operacional exigiriam mais construção própria; visual Material precisa ser cuidadosamente adaptado para não parecer genérico; theming exige adapter igualmente disciplinado | Mantida como fallback se a licença PrimeUI não for viável. Não foi escolhida agora porque entrega menos componentes prontos para a densidade esperada |
| **C. CDK + componentes próprios** | Máximo controle visual, independência de biblioteca e aderência total ao design system | Maior custo de construção, testes e acessibilidade; tabelas, overlays, selects e datepickers consumiriam tempo do mock | Rejeitada para a primeira fatia. Pode ser usada pontualmente quando PrimeNG não atender |
| **D. Copiar o tema ou componentes da Enkomenda** | Rapidez inicial aparente | Copiaria identidade, aliases legados e decisões visuais de outro produto; violaria a fronteira white-label do Koinonia | Rejeitada. Serão copiados apenas o padrão arquitetural de adapter/tokens e a disciplina de wrappers/enforcement |
| **E. Misturar PrimeNG e Angular Material** | Usar o “melhor” de cada biblioteca pontualmente | Dois sistemas visuais, dois modelos de theming, mais bundle, inconsistência de foco/teclado e manutenção dupla | Rejeitada. CDK pode complementar comportamentos, mas não deve haver duas bibliotecas visuais principais |

## 4. Consequências

### Positivas

- Acelera a construção de telas densas de secretaria, tesouraria, estrutura e relatórios.
- Reduz a necessidade de construir do zero componentes operacionais como tabelas, selects, datepickers, dialogs, menus, tags e toasts.
- O adapter de tokens preserva o contrato white-label: o tema de cada ministério resolve aliases semânticos sem reescrever componentes.
- O mesmo mecanismo pode atender light/dark no futuro, pois os valores são variáveis CSS resolvidas em runtime.
- A experiência acumulada na Enkomenda orienta armadilhas de contraste, geometria de inputs, overrides e enforcement.
- Wrappers próprios criam uma camada de isolamento: mesmo usando PrimeNG, as telas passam a depender de uma API visual do Koinonia.

### Negativas/trade-offs

- PrimeNG 22 exige governança de licença. Ausência, invalidade ou expiração da chave pode gerar aviso visual em runtime.
- Se o modelo comercial/institucional do Koinonia não se enquadrar na Community License, haverá custo recorrente ou necessidade de migração para o fallback.
- A biblioteca traz opiniões visuais próprias; sem wrappers e lint, as telas podem virar um “admin template” genérico.
- O adapter precisa cobrir contraste, densidade, formulários, navegação, overlay, feedback e componentes usados, não apenas cor primária.
- Atualizações do PrimeNG e do `@primeuix/themes` precisam ser coordenadas, pois o adapter depende da estrutura do preset.
- O app Flutter de membros não compartilha componentes com o backoffice; a coerência continuará vindo dos tokens e das receitas, não da mesma biblioteca.

### O que precisa ser monitorado

- Elegibilidade e vigência da licença PrimeUI, responsável pela renovação e armazenamento seguro da chave.
- Contraste WCAG dos pares usados pelo preset, principalmente ação primária, links, foco e estados de erro.
- Crescimento de `::ng-deep`, `!important`, hex hardcoded e overrides locais.
- Tamanho do bundle inicial e lazy loading por módulo.
- Diferenças de comportamento de teclado/foco entre componentes PrimeNG e expectativas de acessibilidade.
- Acoplamento das telas ao PrimeNG: os wrappers devem continuar finos e consistentes.

## 5. Reversibilidade

A decisão é moderadamente reversível durante o mock. O custo de reversão será menor se:

- as telas usarem wrappers `ko-*` em vez de componentes PrimeNG diretamente;
- o adapter ficar isolado em um único arquivo/pacote;
- os dados continuarem atrás de contratos/repositórios;
- o design system não adotar nomes `--p-*` como API pública;
- a configuração ministerial continuar resolvendo apenas aliases semânticos do Koinonia.

Se a licença PrimeUI não for viável, o fallback é **Angular Material + CDK**. Nesse caso, a arquitetura de tokens e wrappers permanece; apenas o adapter visual e os componentes internos precisariam ser substituídos. Depois que muitos fluxos estiverem construídos diretamente sobre componentes PrimeNG, a reversão ficará proporcionalmente mais cara.

## 6. Validação e revisão

A decisão será considerada funcionando se:

- a Fase 0 produzir um app com tema Koinonia sem aviso de licença;
- os primeiros componentes compartilhados consumirem apenas aliases semânticos e passarem contraste/foco por teclado;
- a troca futura de pacote ministerial alterar marca, superfícies e tipografia sem edição de telas;
- as telas densas de listagem/filtro/formulário forem implementadas sem CSS global específico de PrimeNG;
- o lint impedir novos hex hardcoded, botões crus e overrides incontrolados.

Revisitar imediatamente se:

- a chave/licença PrimeUI não puder ser obtida ou mantida;
- o modelo contratual do Koinonia deixar de se enquadrar na Community License e o custo comercial não for aceito;
- o preset exigir overrides excessivos para atender contraste, densidade ou identidade;
- os componentes críticos de tabela/formulário apresentarem limitações de acessibilidade ou manutenção incompatíveis com o produto.

## 7. Links e evidências

- [ADR-0001 — Backoffice único e modular](./adr-0001-backoffice-unico-modular.md)
- [Spec técnica e plano do backoffice mockado](../03-especificacoes/tecnicas/spec-tecnica-backoffice-mockado.md)
- [Arquitetura do MVP](../03-especificacoes/tecnicas/spec-tecnica-arquitetura-alto-nivel-mvp.md)
- [Design system do Koinonia](../../design-system/README.md)
- Evidência externa analisada: `../Encomendas/projects/admin`, `../Encomendas/design-system/primeng/enkomenda-primeng.ts` e `../Encomendas/design-system/README.md`, especialmente o uso de `definePreset(Aura, enkomendaPrimeNgPreset)`, mapeamento por `var(--ek-*)`, wrappers e lint de convenções de UI.
