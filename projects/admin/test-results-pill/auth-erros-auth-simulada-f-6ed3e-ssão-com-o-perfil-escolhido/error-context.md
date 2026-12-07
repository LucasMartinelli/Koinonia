# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth-erros.spec.ts >> auth simulada, feedback e erros >> sair leva ao login e entrar restaura a sessão com o perfil escolhido
- Location: e2e/auth-erros.spec.ts:5:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Abrir menu do usuário' })

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - generic [ref=e3]:
    - link "Pular para o conteúdo" [ref=e4] [cursor=pointer]:
      - /url: "#conteudo-principal"
    - generic [ref=e5]:
      - complementary "Navegação principal" [ref=e6]:
        - link [ref=e8] [cursor=pointer]:
          - /url: /gestao/inicio
          - img "Assembleia de Deus em São Paulo — Ministério do Belém" [ref=e9]
        - navigation [ref=e10]:
          - generic [ref=e11]:
            - heading "Principal" [level=2] [ref=e12]
            - link "Início" [ref=e13] [cursor=pointer]:
              - /url: /gestao/inicio
          - generic [ref=e18]:
            - heading "Secretaria" [level=2] [ref=e19]
            - link "Pessoas" [ref=e20] [cursor=pointer]:
              - /url: /gestao/pessoas
            - link "Solicitações" [ref=e27] [cursor=pointer]:
              - /url: /gestao/solicitacoes
            - link "Documentos" [ref=e32] [cursor=pointer]:
              - /url: /gestao/documentos
            - link "Batismo" [ref=e37] [cursor=pointer]:
              - /url: /gestao/batismo
          - generic [ref=e42]:
            - heading "Operação" [level=2] [ref=e43]
            - link "Agenda" [ref=e44] [cursor=pointer]:
              - /url: /gestao/agenda
            - link "Grupos" [ref=e48] [cursor=pointer]:
              - /url: /gestao/grupos
            - link "Escalas" [ref=e55] [cursor=pointer]:
              - /url: /gestao/escalas
            - link "EBD" [ref=e60] [cursor=pointer]:
              - /url: /gestao/ebd
            - link "Avisos" [ref=e64] [cursor=pointer]:
              - /url: /gestao/avisos
          - generic [ref=e69]:
            - heading "Tesouraria" [level=2] [ref=e70]
            - link "Painel financeiro" [ref=e71] [cursor=pointer]:
              - /url: /gestao/tesouraria/painel
            - link "Lançamentos" [ref=e76] [cursor=pointer]:
              - /url: /gestao/tesouraria/lancamentos
            - link "Prestação de contas" [ref=e81] [cursor=pointer]:
              - /url: /gestao/tesouraria/prestacao-contas
          - generic [ref=e87]:
            - heading "Administração" [level=2] [ref=e88]
            - link "Unidades" [ref=e89] [cursor=pointer]:
              - /url: /gestao/estrutura/unidades
            - link "Acessos" [ref=e95] [cursor=pointer]:
              - /url: /gestao/estrutura/acessos
            - link "Relatórios" [ref=e100] [cursor=pointer]:
              - /url: /gestao/relatorios
        - generic [ref=e104]:
          - generic [ref=e105]: Perfil
          - strong [ref=e106]: Administração geral · Sede do Ministério
      - generic [ref=e107]:
        - banner [ref=e108]:
          - button "Sede do Ministério SETOR 1" [ref=e111] [cursor=pointer]:
            - generic [ref=e112]: Sede do Ministério
            - generic [ref=e114]: SETOR 1
          - button "Buscar página, pessoa ou ação… ⌘K" [ref=e115] [cursor=pointer]:
            - generic [ref=e119]: Buscar página, pessoa ou ação…
            - generic [ref=e120]: ⌘K
          - button "Abrir menu da conta" [ref=e122] [cursor=pointer]:
            - generic [ref=e123]:
              - strong [ref=e124]: Administração geral
              - generic [ref=e125]: Sede do Ministério
            - generic [aria-hidden] [ref=e126]: AG
        - main [ref=e129]:
          - generic [ref=e130]:
            - generic [ref=e133]:
              - heading "Boa noite" [level=1] [ref=e134]
              - paragraph [ref=e135]: quinta-feira, 3 de dezembro · Administração geral · Sede do Ministério
            - region "Governo da rede" [ref=e136]:
              - generic [ref=e137]:
                - heading "Governo da rede" [level=2] [ref=e138]
                - generic [ref=e142]: Sede do Ministério · operação própria + rede
              - generic [ref=e143]:
                - generic "Decisões do nível" [ref=e144]:
                  - link "0 trâmite(s) na custódia deste nível 6 em supervisão sem ação direta" [ref=e145] [cursor=pointer]:
                    - /url: /gestao/solicitacoes
                    - strong [ref=e146]: "0"
                    - generic [ref=e147]: trâmite(s) na custódia deste nível
                    - generic [ref=e148]: 6 em supervisão sem ação direta
                  - link "0 prestação(ões) para receber 0 em conferência para homologar" [ref=e149] [cursor=pointer]:
                    - /url: /gestao/tesouraria/prestacao-contas
                    - strong [ref=e150]: "0"
                    - generic [ref=e151]: prestação(ões) para receber
                    - generic [ref=e152]: 0 em conferência para homologar
                  - link "2 relatório(s) aguardando conferência 1 devolvido(s) às unidades" [ref=e153] [cursor=pointer]:
                    - /url: /gestao/relatorios
                    - strong [ref=e154]: "2"
                    - generic [ref=e155]: relatório(s) aguardando conferência
                    - generic [ref=e156]: 1 devolvido(s) às unidades
                  - link "2 igreja(s) com envio incompleto cobertura média 33%" [ref=e157] [cursor=pointer]:
                    - /url: /gestao/relatorios
                    - strong [ref=e158]: "2"
                    - generic [ref=e159]: igreja(s) com envio incompleto
                    - generic [ref=e160]: cobertura média 33%
                - generic [ref=e161]:
                  - heading "Pendências por unidade" [level=3] [ref=e162]
                  - generic [ref=e163]:
                    - generic [ref=e164]: Igreja Betel
                    - generic [ref=e165]: 2 trâm.
                    - generic [ref=e166]: em-conferencia
                    - generic [ref=e167]: 1 relat.
                  - generic [ref=e168]:
                    - generic [ref=e169]: Igreja de Vila Constância
                    - generic [ref=e170]: 3 trâm.
                    - generic [ref=e171]: aberta
                    - generic [ref=e172]: 1 relat.
                  - generic [ref=e173]:
                    - generic [ref=e174]: Sede Setorial Cidade Ademar
                    - generic [ref=e175]: 0 trâm.
                    - generic [ref=e176]: enviada
                    - generic [ref=e177]: 2 relat.
                  - generic [ref=e178]:
                    - generic [ref=e179]: Igreja Monte Horebe
                    - generic [ref=e180]: 0 trâm.
                    - generic [ref=e181]: aberta
                    - generic [ref=e182]: 1 relat.
                  - generic [ref=e183]:
                    - generic [ref=e184]: Igreja Nova Aliança
                    - generic [ref=e185]: 0 trâm.
                    - generic [ref=e186]: aberta
                    - generic [ref=e187]: 1 relat.
                  - generic [ref=e188]:
                    - generic [ref=e189]: Sede do Ministério
                    - generic [ref=e190]: 1 trâm.
                    - generic [ref=e191]: aberta
                    - generic [ref=e192]: 0 relat.
            - region "Resumo" [ref=e193]:
              - link "6 Solicitações pendentes aguardando tratamento" [ref=e194] [cursor=pointer]:
                - /url: /gestao/solicitacoes
                - strong [ref=e195]: "6"
                - generic [ref=e196]: Solicitações pendentes
                - generic [ref=e197]: aguardando tratamento
              - link "6 Eventos nos próximos 7 dias na agenda da unidade" [ref=e201] [cursor=pointer]:
                - /url: /gestao/agenda
                - strong [ref=e202]: "6"
                - generic [ref=e203]: Eventos nos próximos 7 dias
                - generic [ref=e204]: na agenda da unidade
              - link "35 Pessoas cadastradas registros ativos e em revisão" [ref=e208] [cursor=pointer]:
                - /url: /gestao/pessoas
                - strong [ref=e209]: "35"
                - generic [ref=e210]: Pessoas cadastradas
                - generic [ref=e211]: registros ativos e em revisão
              - link "2 Escalas visíveis publicadas ou pendentes" [ref=e215] [cursor=pointer]:
                - /url: /gestao/escalas
                - strong [ref=e216]: "2"
                - generic [ref=e217]: Escalas visíveis
                - generic [ref=e218]: publicadas ou pendentes
            - generic [ref=e222]:
              - generic [ref=e223]:
                - generic [ref=e224]:
                  - heading "Exige atenção" [level=2] [ref=e225]
                  - generic [ref=e228]: 4 pendências
                - generic [ref=e230]:
                  - link "6 solicitações pendentes fila da secretaria" [ref=e231] [cursor=pointer]:
                    - /url: /gestao/solicitacoes
                    - generic [ref=e235]: "6"
                    - generic [ref=e236]:
                      - strong [ref=e237]: solicitações pendentes
                      - generic [ref=e238]: fila da secretaria
                  - link "5 lançamentos por conciliar bloqueia o fechamento" [ref=e241] [cursor=pointer]:
                    - /url: /gestao/tesouraria/prestacao-contas
                    - generic [ref=e245]: "5"
                    - generic [ref=e246]:
                      - strong [ref=e247]: lançamentos por conciliar
                      - generic [ref=e248]: bloqueia o fechamento
                  - link "4 prestações abertas fechamento do período" [ref=e251] [cursor=pointer]:
                    - /url: /gestao/tesouraria/prestacao-contas
                    - generic [ref=e256]: "4"
                    - generic [ref=e257]:
                      - strong [ref=e258]: prestações abertas
                      - generic [ref=e259]: fechamento do período
                  - link "5 avisos com ciência baixa comunicação institucional" [ref=e262] [cursor=pointer]:
                    - /url: /gestao/avisos
                    - generic [ref=e266]: "5"
                    - generic [ref=e267]:
                      - strong [ref=e268]: avisos com ciência baixa
                      - generic [ref=e269]: comunicação institucional
              - generic [ref=e272]:
                - generic [ref=e273]:
                  - heading "Próximos 7 dias" [level=2] [ref=e274]
                  - generic [ref=e277]: a partir de 03/12
                - generic [ref=e279]:
                  - link "Escola bíblica dominical 09:00 · Igreja de Vila Constância" [ref=e280] [cursor=pointer]:
                    - /url: /gestao/agenda
                    - generic [aria-hidden] [ref=e281]:
                      - strong [ref=e282]: "06"
                      - generic [ref=e283]: dez.
                    - generic [ref=e284]:
                      - strong [ref=e285]: Escola bíblica dominical
                      - generic [ref=e286]: 09:00 · Igreja de Vila Constância
                  - link "Escola bíblica dominical 09:00 · Sede do Ministério" [ref=e289] [cursor=pointer]:
                    - /url: /gestao/agenda
                    - generic [aria-hidden] [ref=e290]:
                      - strong [ref=e291]: "06"
                      - generic [ref=e292]: dez.
                    - generic [ref=e293]:
                      - strong [ref=e294]: Escola bíblica dominical
                      - generic [ref=e295]: 09:00 · Sede do Ministério
                  - link "Escola bíblica dominical 09:00 · Sede Setorial Cidade Ademar" [ref=e298] [cursor=pointer]:
                    - /url: /gestao/agenda
                    - generic [aria-hidden] [ref=e299]:
                      - strong [ref=e300]: "06"
                      - generic [ref=e301]: dez.
                    - generic [ref=e302]:
                      - strong [ref=e303]: Escola bíblica dominical
                      - generic [ref=e304]: 09:00 · Sede Setorial Cidade Ademar
                  - link "Santa Ceia 09:00 · Igreja de Vila Constância" [ref=e307] [cursor=pointer]:
                    - /url: /gestao/agenda
                    - generic [aria-hidden] [ref=e308]:
                      - strong [ref=e309]: "06"
                      - generic [ref=e310]: dez.
                    - generic [ref=e311]:
                      - strong [ref=e312]: Santa Ceia
                      - generic [ref=e313]: 09:00 · Igreja de Vila Constância
                  - link "Culto de celebração 18:00 · Sede do Ministério" [ref=e316] [cursor=pointer]:
                    - /url: /gestao/agenda
                    - generic [aria-hidden] [ref=e317]:
                      - strong [ref=e318]: "06"
                      - generic [ref=e319]: dez.
                    - generic [ref=e320]:
                      - strong [ref=e321]: Culto de celebração
                      - generic [ref=e322]: 18:00 · Sede do Ministério
                  - link "Culto de celebração 18:00 · Igreja de Vila Constância" [ref=e325] [cursor=pointer]:
                    - /url: /gestao/agenda
                    - generic [aria-hidden] [ref=e326]:
                      - strong [ref=e327]: "06"
                      - generic [ref=e328]: dez.
                    - generic [ref=e329]:
                      - strong [ref=e330]: Culto de celebração
                      - generic [ref=e331]: 18:00 · Igreja de Vila Constância
            - generic [ref=e334]:
              - generic [ref=e335]:
                - heading "Ações rápidas" [level=2] [ref=e336]
                - generic [ref=e339]: Ministério inteiro
              - generic [ref=e341]:
                - link "Revisar pessoas e pendências cadastrais" [ref=e342] [cursor=pointer]:
                  - /url: /gestao/pessoas
                - link "Confirmar escalas da próxima semana" [ref=e349] [cursor=pointer]:
                  - /url: /gestao/escalas
                - link "Conferir painel financeiro" [ref=e354] [cursor=pointer]:
                  - /url: /gestao/tesouraria/painel
                - link "Revisar concessões de acesso" [ref=e359] [cursor=pointer]:
                  - /url: /gestao/estrutura/acessos
                - link "Ver agenda institucional" [ref=e364] [cursor=pointer]:
                  - /url: /gestao/agenda
  - generic:
    - generic "Notificações"
  - button "Abrir contexto de demonstração" [ref=e368] [cursor=pointer]:
    - generic [ref=e370]: Contexto
```

# Test source

```ts
  1  | import { expect, type Page } from '@playwright/test';
  2  | 
  3  | const LEGACY_PROFILE_IDS: Record<string, string> = {
  4  |   'admin-instancia': 'administrador:sede-ministerio',
  5  |   'secretaria-principal': 'secretaria:sede-ministerio',
  6  |   'secretaria-setorial': 'secretaria:sede-setorial',
  7  |   'secretaria-setorial-sul': 'secretaria:sede-setorial:setor-sul',
  8  |   'secretaria-local': 'secretaria:igreja',
  9  |   'pastor-dirigente': 'pastor:igreja',
  10 |   'tesouraria-local': 'tesouraria:igreja',
  11 |   'tesouraria-setorial': 'tesouraria:sede-setorial',
  12 |   'coordenador-departamento': 'coordenador:sede-setorial',
  13 |   'lider-ministerio': 'lider:igreja',
  14 |   multiplo: 'secretaria:igreja'
  15 | };
  16 | 
  17 | function profileParts(profileId: string): { role: string; level: string } {
  18 |   const normalized = LEGACY_PROFILE_IDS[profileId] ?? profileId;
  19 |   const [role, level, scope] = normalized.split(':');
  20 |   if (scope) {
  21 |     throw new Error(`loginAs não preserva variantes concretas de escopo: ${profileId}`);
  22 |   }
  23 |   return { role, level };
  24 | }
  25 | 
  26 | export async function openMockDock(page: Page): Promise<void> {
  27 |   const trigger = page.getByRole('button', { name: /Abrir contexto de demonstração/ });
  28 |   if ((await trigger.getAttribute('aria-expanded')) !== 'true') {
  29 |     await trigger.click();
  30 |   }
  31 |   await expect(page.locator('#mock-context-panel')).toBeVisible();
  32 | }
  33 | 
  34 | export async function closeMockDock(page: Page): Promise<void> {
  35 |   const collapse = page.getByRole('button', { name: /Fechar contexto de demonstração/ });
  36 |   if (await collapse.isVisible()) {
  37 |     await collapse.click();
  38 |   }
  39 |   await expect(page.locator('#mock-context-panel')).toHaveCount(0);
  40 | }
  41 | 
  42 | export async function openUserMenu(page: Page): Promise<void> {
> 43 |   await page.getByRole('button', { name: 'Abrir menu do usuário' }).click();
     |                                                                     ^ Error: locator.click: Test timeout of 30000ms exceeded.
  44 |   await expect(page.getByRole('button', { name: /Restaurar dados iniciais/ })).toBeVisible();
  45 | }
  46 | 
  47 | export async function chooseSelect(page: Page, inputId: string, option: string): Promise<void> {
  48 |   await openMockDock(page);
  49 |   await page.locator(`#${inputId}`).click();
  50 |   await page.locator('.p-select-option').filter({ hasText: option }).first().click();
  51 |   await expect(page.locator(`#${inputId}`)).toContainText(option);
  52 | }
  53 | 
  54 | export async function chooseSimulation(page: Page, option: 'normal' | 'lento' | 'erro' | 'vazio'): Promise<void> {
  55 |   const labels: Record<string, string> = {
  56 |     normal: 'Normal',
  57 |     lento: 'Carregamento lento',
  58 |     erro: 'Erro de carregamento',
  59 |     vazio: 'Sem registros'
  60 |   };
  61 |   await openMockDock(page);
  62 |   const advanced = page.locator('#mock-simulation-details');
  63 |   if ((await advanced.getAttribute('open')) === null) {
  64 |     await advanced.locator('summary').click();
  65 |   }
  66 |   await chooseSelect(page, 'simulacao-select', labels[option]);
  67 | }
  68 | 
  69 | export async function chooseLevel(page: Page, option: string): Promise<void> {
  70 |   await chooseSelect(page, 'level-select', option);
  71 | }
  72 | 
  73 | export async function chooseRole(page: Page, option: string): Promise<void> {
  74 |   await chooseSelect(page, 'role-select', option);
  75 | }
  76 | 
  77 | export async function openLoginDemo(page: Page): Promise<void> {
  78 |   const drawer = page.locator('#login-demo-drawer');
  79 |   if ((await drawer.getAttribute('open')) === null) {
  80 |     await drawer.locator('summary').click();
  81 |   }
  82 |   await expect(page.locator('#login-level')).toBeVisible();
  83 | }
  84 | 
  85 | export async function loginAs(page: Page, profileId: string): Promise<void> {
  86 |   const { role, level } = profileParts(profileId);
  87 |   await page.goto('/entrar');
  88 |   await openLoginDemo(page);
  89 |   await page.locator('#login-level').selectOption(level);
  90 |   await page.locator('#login-role').selectOption(role);
  91 |   await page.getByRole('button', { name: 'Entrar' }).click();
  92 | }
  93 | 
```