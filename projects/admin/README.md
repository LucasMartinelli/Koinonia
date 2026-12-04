# Koinonia Admin — backoffice mockado

Aplicação Angular do painel de gestão do Koinonia. Nesta fase ela é um **protótipo navegável 100% mockado**: não possui autenticação, API ou persistência real e todos os nomes/valores são fictícios.

## Executar

Na raiz do monorepo:

```bash
npm run admin:start
```

Ou neste diretório:

```bash
npm install
npm start
```

Abra `http://localhost:4200/gestao/inicio`.

## Verificação

```bash
npm run verify      # typecheck + lint + testes unitários + build
npm run test:e2e    # fluxos Playwright contra o dev server
```

Na raiz, o equivalente principal é `npm run admin:verify`.

## Arquitetura do mock

- Shell único em `/gestao`, com navegação lazy-loaded por domínio.
- `AppContextService` mantém perfil mockado, unidade em uso, capabilities e menu.
- `capabilityGuard` impede navegação interna para rotas fora do perfil e mostra `/gestao/sem-acesso`; isso é uma simulação de UX, não segurança real.
- `GestaoDataRepository` é o contrato consumido pelas telas. `MockDataService` é a implementação em memória e aplica recorte por unidade/subárvore.
- Fixtures ficam no serviço mockado nesta primeira fatia; a próxima evolução deve separá-las por domínio sem alterar templates.
- O seletor de perfil é apenas ferramenta de demonstração. A autorização real será verificada pela API.

## UI e tokens

- PrimeNG 22 + preset Aura.
- O preset é criado em `src/app/core/theme/koinonia-preset.ts` a partir do adapter central `../../design-system/primeng/koinonia-primeng.ts`.
- Componentes usam aliases semânticos `var(--color-*)` dos exports do design system; primitivos `--adb-*` não devem aparecer no app.
- Botões devem passar pelo wrapper `<ko-button>`. O script `npm run lint:ui` bloqueia p-button cru, hex hardcoded em SCSS, `::ng-deep` e `!important` em overrides PrimeNG.

## Licença PrimeUI

PrimeNG 22 exige configuração de licença PrimeUI. A chave não é commitada: antes de `start`, `build`, `test` ou `typecheck`, o script `scripts/write-primeui-license.mjs` gera `src/environments/primeui-license.generated.ts` a partir da variável `PRIMEUI_LICENSE`. Sem uma chave válida, o aviso “Invalid PrimeUI License” aparece no canto inferior da interface.

Para desenvolver/distribuir sem o aviso, obtenha a licença adequada (Community ou Commercial), configure `PRIMEUI_LICENSE` localmente/na CI conforme o ADR-0004 e rode os comandos normais. Para desenvolvimento local persistente, use `.env.local` com `PRIMEUI_LICENSE=...`; o arquivo é ignorado pelo git. Nunca copie uma chave de outro produto sem confirmar que o titular e a elegibilidade são os mesmos.

## Jornadas simuladas

As jornadas prioritárias da spec estão implementadas de ponta a ponta em memória:

1. **Secretaria:** ficha da pessoa → nova solicitação com validação → fila pendente → aprovar (emite documento documental) ou devolver com motivo.
2. **Contexto múltiplo:** perfil com papéis acumulados, menu por capabilities, departamento no shell e acesso negado simulado por URL.
3. **Escalas:** detalhe com atribuições do evento, publicar rascunho, confirmar e substituir escolhendo participante.
4. **Tesouraria:** filtros por período/categoria, criar lançamento validado, confirmar, estornar (sai dos totais) e prestação computada com completude por unidade.
5. **Acessos:** concessão com prévia de menu por papel, distinção cargo eclesiástico × papel de software e trilha fictícia de auditoria.

## Fluxos hierárquicos (Sede do Ministério → Sedes Setoriais → igrejas)

- **Unidades em árvore:** contagens agregadas por unidade e subárvore (pessoas, eventos, lançamentos) e indicação do recorte atual.
- **Transferência de membros:** carta de transferência exige unidade de destino; a aprovação move a pessoa para a igreja de destino em memória.
- **Importação simulada:** texto colado no formato `nome; telefone` gera prévia de válidos/duplicados/inválidos antes de importar para a unidade em uso.
- **Calendário mensal:** grade navegável com eventos por dia, criação validada e detalhe com escalas vinculadas do recorte.
- **Repasse entre unidades:** Sede Setorial (ou Sede do Ministério) → unidade da subárvore gera par saída/entrada pendente em memória.
- **Fechamento de prestação:** máquina de estados por unidade (aberta → enviada → homologada); fechar é bloqueado enquanto houver lançamentos pendentes de conciliação.

## Capacidades transversais

- **Paleta de comando (⌘K):** busca páginas permitidas pelo perfil, pessoas do recorte e ações rápidas; Enter executa o primeiro resultado, Esc fecha.
- **Simulação de condições:** seletor no shell — normal, rede lenta (skeleton 1,4s), erro de carregamento (banner com retry) e recorte vazio (exercita os estados vazios das tabelas). Implementado na porta central do `MockDataService`.
- **Home cockpit:** painéis computados de atenção operacional e próximos 7 dias.
- **Edição de lançamento:** descrição, categoria e valor editáveis em memória (estornado não edita).

## Auth simulada, feedback e erros

- **Login/logout/sessão expirada:** `/entrar` fora do shell; a sessão simulada persiste em `sessionStorage` (sobrevive reload, recomeça em aba nova); ação “Simular sessão expirada” na paleta ⌘K; guarda redireciona não autenticados.
- **Feedback central:** toasts no canto inferior emitidos por toda mutação; no modo erro de carregamento **as escritas são bloqueadas** com toast de falha — não aplicam nada.
- **Rota inválida:** estado de “não encontrada” dentro do shell, distinto de acesso negado.
- **Avisos:** criação validada com alcance por subárvore, detalhe com ciência projetada por unidade e destinatários estimados.

## Step-up, relatórios e white-label

- **Step-up simulado:** homologar prestação e conceder acesso abrem verificação adicional centralizada (`StepUpService`); cancelar não aplica nada.
- **Relatórios computados:** agregações reais das fixtures por unidade/status/categoria, reagindo ao recorte.
- **White-label ao vivo:** em Configuração → Ministério, presets redefinem os aliases de tema no documento e propagam pelo shell — demonstração do mecanismo multi-ministério sem hex novo.

Mutações vivem apenas na memória da aba: navegação interna preserva o estado, mas recarregar a página volta às fixtures iniciais. O botão **Redefinir** na barra superior restaura o estado explicitamente.

## Testes E2E

Os testes em `e2e/gestao.spec.ts` cobrem:

- adaptação do menu por perfil;
- acesso negado simulado por URL interna;
- confirmação de escala em memória;
- filtro de registros pelo recorte da unidade.

Os testes em `e2e/jornadas.spec.ts` percorrem as cinco jornadas transacionais (secretaria, devolução, escalas, tesouraria e acessos) usando navegação client-side, como um usuário real.

Os testes em `e2e/hierarquia.spec.ts` cobrem os fluxos hierárquicos: transferência de membro movendo a pessoa ao aprovar, importação com prévia de duplicados/inválidos, calendário mensal com detalhe e criação, e repasse pareado seguido de fechamento/homologação da prestação.

Os testes em `e2e/simulacao.spec.ts` cobrem a paleta de comando, os modos de simulação (erro/vazio/lento), a edição de lançamento e o cockpit da home.

Os testes em `e2e/auth-erros.spec.ts` cobrem login/logout/sessão expirada, guarda de rotas, página não encontrada, toasts e bloqueio de escrita em modo erro, e o fluxo de avisos.

Os testes em `e2e/stepup-relatorios-tema.spec.ts` cobrem o step-up em homologação e concessão (incluindo cancelamento), os relatórios computados e a aplicação/restauração do tema white-label.

O `playwright.config.ts` usa o Chrome instalado no sistema e sobe `ng serve` automaticamente quando não há servidor em `127.0.0.1:4200`.
