# Koinonia — guia para agentes

Plataforma white-label para ministérios das Assembleias de Deus; primeira instância: AD Belém/SP. Documentação principal em `docs/README.md`; design em `DESIGN.md` e `design-system/README.md`.

## Regra de ouro: white-label é invisível

A natureza multi-ministério é **exclusivamente interna de desenvolvimento** e jamais pode aparecer em qualquer superfície visível para a igreja (UI, títulos de aba, e-mails, PDFs, mensagens de erro, assets). Para o usuário, o sistema é 100% desenhado para o ministério específico — hoje, a AD Belém:

- **O nome "Koinonia" nunca aparece** em superfícies visíveis; é apenas nome interno do projeto (repo, pacotes, identificadores de código — esses podem usar `koinonia`/`ko` livremente).
- **Nada de trocador de tema, seletor de ministério/instância** ou qualquer UI que exponha o mecanismo white-label. A infraestrutura de temas (aliases, presets, pacotes de marca) vive só no código e em ferramentas internas.
- **Nada de vocabulário de plataforma** na copy: "instância", "white-label", "tenant", "outro ministério", "pacote ministerial" são termos internos. A copy usa o vocabulário da própria igreja ("a igreja", "o ministério", "administração geral").
- **Vocabulário institucional obrigatório:** use `Igreja` para a unidade local, `Sede Setorial` para a igreja que coordena um setor e `Sede do Ministério` para a sede geral. Não use “templo”, “congregação” ou “comunidade” (nem derivados como “comunitária”) em copy ou documentação de produto; exceções apenas para citações fiéis de fontes externas e para “congregado” como categoria de vínculo de pessoa.
- Marca visível é sempre a da igreja: brasão, nome e cores da AD Belém (assets em `design/referencias-assets/`, cópias de uso no app em `projects/admin/public/brand/`).

## Regra visual inegociável: zero arcos

Proibido em qualquer superfície do sistema (web, mobile, PDFs, assets): silhuetas de arco/túmulo (cantos superiores mais arredondados que os inferiores), padrões de arcos em linha, tramas ogivais, molduras ou clip paths em formato de arco. Raio uniforme nos quatro cantos, sempre; a única assimetria legítima é a curva de base de painel imersivo que sangra na borda da tela. Identidade vem de cor, tipografia e composição — nunca de forma geométrica decorativa. Detalhes em `DESIGN.md`, seção Shapes.

## Projetos

- `projects/admin`: backoffice Angular 22 + PrimeNG, atualmente protótipo navegável 100% mockado. Não usar dados reais. O seletor de perfil é demonstração, não autenticação.
- `projects/mobile`: app Flutter de membros, também em construção/mock. Não modificar sem pedido explícito.
- `design-system`: fonte dos tokens. Componentes consomem aliases `--color-*`; nunca primitivos `--adb-*` diretamente.

## Comandos

```bash
npm run tokens:check
npm run admin:start
npm run admin:verify
npm run admin:test:e2e
```

Em `projects/admin`, `npm run verify` executa typecheck, lint, testes unitários e build. `npm run lint:ui` bloqueia `<p-button>` fora do wrapper, hex em SCSS, `::ng-deep` e `!important` em overrides PrimeNG.

## Licença PrimeUI

PrimeNG 22 exige licença. Não commitar chave. Use `PRIMEUI_LICENSE` no ambiente ou `projects/admin/.env.local` (ignorado); `scripts/write-primeui-license.mjs` gera o arquivo local antes dos comandos npm.

## Convenções

- Documentos em português.
- Angular standalone, signals, Reactive Forms, control flow nativo e `ChangeDetectionStrategy.OnPush`.
- Feedback do admin: confirmações e falhas de ação passam pelo `FeedbackService`/toast global; validações de formulário permanecem inline. Na camada HTTP, erros de rede/5xx são globais no interceptor e 4xx são tratados no contexto da ação com `FeedbackService.apiError()`.
- Rotas do admin sob `/gestao`; capabilities reais serão validadas futuramente pela API, mas o mock já usa `capabilityGuard` para UX de autorização.
- Artefatos de validação visual (`output/`, `test-results/`, `playwright-report/`) são temporários e não devem ser commitados.
- Servidor dev × e2e: `npm start` do admin bind IPv6-only (`localhost`); o e2e sobe o próprio servidor com `--host 127.0.0.1`. Nunca rode o e2e com um dev server próprio ocupando a 4200 — o reuse falha silenciosamente e os testes quebram por timeout de navegação. Rodadas paralelas de playwright no mesmo projeto colidem os artefatos de `test-results/` (ENOENT em `browserContext.close`); rodar em sequência ou com workers baixos.
- Não commitar nem fazer push sem pedido explícito do usuário.

## Backend (`projects/backend`)

- Verificação completa: `./mvnw test` na raiz de `projects/backend` — os testes de integração (`*IT`, Testcontainers/PostgreSQL 18) rodam no surefire junto com os unitários. **Nunca** verificar só com `compile` ou testes unitários: ITs fora do comando padrão já esconderam bugs reais (reversão de importação, controller de avisos).
- Docker: a stack dev canônica é `docker compose up` em `projects/backend` com projeto nomeado `koinonia` — API em `http://localhost:18080` e PostgreSQL local em `127.0.0.1:15432`, ambos vinculados só a localhost. `infra/compose` é apenas compatibilidade que inclui o compose canônico; não edite-o como fonte separada. O volume `backend_pgdata` NÃO é deste projeto; não removê-lo.
- Smoke da jornada ponta a ponta: `projects/backend/scripts/smoke-jornada.sh`.
- Arquitetura: monólito modular com fronteiras verificadas por ArchUnit — comunicação inter-módulo somente pelas interfaces de `*/api/`; autorização nos application services via `Autorizacao` (contexto ambiente), nunca só no controller; dinheiro sempre em centavos (`long`), nunca ponto flutuante.
- As regras ArchUnit (`ArquiteturaModulosTest`) são geradas da lista canônica `MODULOS` — ao criar módulo novo, registrá-lo lá. O grafo entre módulos é verificado como acíclico: se um módulo precisa de algo de quem já depende dele, a solução é porta invertida no `api` de quem consome (ex.: `EstruturaInstitucionalPort`/`PessoasCadastroPort` em `identidade.api`, implementadas pelos módulos detalhe).
- Contexto de autenticação fora do HTTP: aplicações leem a conta corrente via `ContextoAutenticacao` (thread-local próprio), nunca `SecurityContextHolder` — esse só aparece no `TokenBearerFilter`. Auditoria de segurança/negação usa o método independente de `Auditoria` (sobrevive a rollback); auditoria de negócio usa o registrador transacional comum.
- Jackson é sempre Jackson 3 (`tools.jackson`), inclusive YAML — nunca reintroduzir `com.fasterxml`; o mapper da fila/handlers é o bean auto-configurado pelo Boot.
- **Motor de erros centralizado** (`nucleocomum.api.erros` + `nucleocomum.internal.web`): todo erro sai no envelope único `{erro: {codigo, mensagem, campos?, detalhes?, idRequisicao, instante}}`. Regras inegociáveis:
  - A mensagem ao cliente vem **sempre** do catálogo `CodigoErro` (enum — código novo exige mensagem PT-BR amigável já na compilação); texto de exceção nunca é serializado. O `getMessage()` da `ErroDominio` é detalhe técnico **só para logs**.
  - Erros de negócio se lançam com `ErroDominio.de(CodigoErro.X)` (+ detalhe técnico opcional de log, + `.comDetalhe(chave, valor)` para dados estruturados); validação de campo com `ErroDominio.validacao(campo, mensagemPTBR)`; enums de requisição com `EnumRequisicao.parse`. Nunca criar códigos fora do enum nem mensagens soltas de erro ao cliente.
  - `campos` usa os nomes do contrato JSON (camelCase) — o frontend exibe inline; `detalhes` carrega dados (ids, status atual), nunca copy.
  - A conversão exceção→envelope mora só no `TratamentoErros` (advice), no `EmissorErroHttp` (fábrica compartilhada) e no `ErroContainerController` (dispatch `/error` do container — exceções que explodem em filtros fora do MVC jamais caem no shape padrão do Spring). Nenhum outro lugar escreve JSON de erro à mão; o `ErroContainerController` nunca lê a mensagem da exceção original, apenas o status. 5xx é sempre sanitizado e logado com o id de requisição (propagado por `X-Request-ID`).
  - Filtros fora do MVC (ex.: `TokenBearerFilter`) delegam qualquer exceção ao `HandlerExceptionResolver` — nunca propagam cru para o container. Bean validation é traduzida deterministicamente pela constraint (`@NotBlank` etc.) — a mensagem default do Hibernate Validator nunca é repassada (templates em inglês); copy específica de campo vira `ErroDominio.validacao` no serviço, nunca `message=` na anotação.
  - `DataIntegrityViolationException` não antecipada vira 409 `CONFLITO` com log de erro — em geral indica validação de negócio faltando, que deve virar código específico no serviço.
  - Cobertura garantida por teste: `CatalogoErrosTest` (tom PT-BR, sem jargão, formato estável), `SanitizacaoErrosTest` (nada de internals no cliente), `ErroContainerControllerTest` (dispatch /error sanitizado) e `MotorErrosIT` (envelope ponta a ponta em todas as camadas).
- Ciclo de vida de contas: emissão de código é dual — conta pendente vira primeiro acesso, conta ativa vira recuperação (troca/perda de aparelho; revoga sessões do provedor ANTES de emitir a nova credencial). Suspensão/encerramento revogam sessões de forma estrita (falha do provedor aborta a operação); encerramento é irreversível; ninguém suspende/encerra a própria conta. O contrato cliente completo está em `docs/03-especificacoes/tecnicas/spec-tecnica-identidade.md`.
- Fixtures fictícias ficam em `db/devseed` e só entram via `FLYWAY_LOCATIONS` explícito; tokens dev no formato `dev:<uid>` (fixtures: secretaria/lider/membro/tesoureiro).
