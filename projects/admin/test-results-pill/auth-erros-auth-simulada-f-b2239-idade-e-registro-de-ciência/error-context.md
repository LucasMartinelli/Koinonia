# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth-erros.spec.ts >> auth simulada, feedback e erros >> avisos: criar com validação, detalhe com ciência por unidade e registro de ciência
- Location: e2e/auth-erros.spec.ts:99:3

# Error details

```
Error: locator.selectOption: Error: Element is not a <select> element
Call log:
  - waiting for locator('#av-aud')
    - locator resolved to <span pc87="" pc88="" data-p="" id="av-aud" tabindex="0" role="combobox" aria-disabled="false" aria-expanded="false" class="p-select-label" data-pc-id="pc87 pc88" aria-haspopup="listbox" data-pc-section="label" aria-label="Toda a igreja">…</span>
  - attempting select option action
    - waiting for element to be visible and enabled

```

# Page snapshot

```yaml
- generic [ref=e1]:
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
              - generic "Avisos" [ref=e131]:
                - generic [ref=e132]:
                  - generic [ref=e133]:
                    - heading "Avisos" [level=1] [ref=e134]
                    - paragraph [ref=e135]: Avisos segmentados por público, com alcance por unidade e acompanhamento de ciência.
                  - button " Novo aviso" [ref=e139] [cursor=pointer]:
                    - generic [ref=e140]: 
                    - generic [ref=e141]: Novo aviso
              - table [ref=e143]:
                - rowgroup [ref=e144]:
                  - row [ref=e145]:
                    - columnheader "ID" [ref=e146]
                    - columnheader "Título" [ref=e147]
                    - columnheader "Audiência" [ref=e148]
                    - columnheader "Unidade" [ref=e149]
                    - columnheader "Data" [ref=e150]
                    - columnheader "Destinatários" [ref=e151]
                    - columnheader "Ciência" [ref=e152]
                    - columnheader "Ações" [ref=e153]
                - rowgroup [ref=e154]:
                  - row [ref=e155]:
                    - cell "A-01" [ref=e156]
                    - cell [ref=e157]:
                      - strong [ref=e158]: Ensaio geral
                    - cell "Departamento Coral" [ref=e159]: DepartamentoCoral
                    - cell "Igreja Monte Horebe" [ref=e160]
                    - cell "02/12/2026" [ref=e161]
                    - cell "4" [ref=e162]
                    - cell "0%" [ref=e163]
                    - cell [ref=e164]:
                      - button "Detalhe" [ref=e167] [cursor=pointer]
                      - button "Registrar ciência" [ref=e171] [cursor=pointer]
                  - row [ref=e173]:
                    - cell "A-10" [ref=e174]
                    - cell [ref=e175]:
                      - strong [ref=e176]: Levantamento de fundos — Congresso de jovens 2027
                    - cell "Departamento Grupo de jovens" [ref=e177]: DepartamentoGrupo de jovens
                    - cell "Igreja de Vila Constância" [ref=e178]
                    - cell "03/12/2026" [ref=e179]
                    - cell "6" [ref=e180]
                    - cell "0%" [ref=e181]
                    - cell [ref=e182]:
                      - button "Detalhe" [ref=e185] [cursor=pointer]
                      - button "Registrar ciência" [ref=e189] [cursor=pointer]
                  - row [ref=e191]:
                    - cell "A-11" [ref=e192]
                    - cell [ref=e193]:
                      - strong [ref=e194]: Escala de domingo publicada
                    - cell "Departamento Grupo de jovens" [ref=e195]: DepartamentoGrupo de jovens
                    - cell "Igreja de Vila Constância" [ref=e196]
                    - cell "04/12/2026" [ref=e197]
                    - cell "6" [ref=e198]
                    - cell "0%" [ref=e199]
                    - cell [ref=e200]:
                      - button "Detalhe" [ref=e203] [cursor=pointer]
                      - button "Registrar ciência" [ref=e207] [cursor=pointer]
                  - row [ref=e209]:
                    - cell "A-12" [ref=e210]
                    - cell [ref=e211]:
                      - strong [ref=e212]: Datas dos congressos de 2027 definidas pela Sede Setorial
                    - cell "Liderança Geral" [ref=e213]: LiderançaGeral
                    - cell "Setor 8 — Cidade Ademar" [ref=e214]
                    - cell "01/12/2026" [ref=e215]
                    - cell "15" [ref=e216]
                    - cell "13%" [ref=e217]
                    - cell [ref=e218]:
                      - button "Detalhe" [ref=e221] [cursor=pointer]
                      - button "Registrar ciência" [ref=e225] [cursor=pointer]
                  - row [ref=e227]:
                    - cell "A-02" [ref=e228]
                    - cell [ref=e229]:
                      - strong [ref=e230]: Reunião de secretarias
                    - cell "Liderança Geral" [ref=e231]: LiderançaGeral
                    - cell "Setor 8 — Cidade Ademar" [ref=e232]
                    - cell "01/12/2026" [ref=e233]
                    - cell "15" [ref=e234]
                    - cell "0%" [ref=e235]
                    - cell [ref=e236]:
                      - button "Detalhe" [ref=e239] [cursor=pointer]
                      - button "Registrar ciência" [ref=e243] [cursor=pointer]
                  - row [ref=e245]:
                    - cell "A-03" [ref=e246]
                    - cell [ref=e247]:
                      - strong [ref=e248]: Campanha social
                    - cell "Toda a igreja Ação social" [ref=e249]: Toda a igrejaAção social
                    - cell "Administração principal" [ref=e250]
                    - cell "30/11/2026" [ref=e251]
                    - cell "33" [ref=e252]
                    - cell "28%" [ref=e253]
                    - cell [ref=e254]:
                      - button "Detalhe" [ref=e257] [cursor=pointer]
                      - button "Registrar ciência" [ref=e261] [cursor=pointer]
                  - row [ref=e263]:
                    - cell "A-13" [ref=e264]
                    - cell [ref=e265]:
                      - strong [ref=e266]: Reunião de regentes — repertório do trimestre
                    - cell "Regentes Geral" [ref=e267]: RegentesGeral
                    - cell "Igreja de Vila Constância" [ref=e268]
                    - cell "02/12/2026" [ref=e269]
                    - cell "5" [ref=e270]
                    - cell "20%" [ref=e271]
                    - cell [ref=e272]:
                      - button "Detalhe" [ref=e275] [cursor=pointer]
                      - button "Registrar ciência" [ref=e279] [cursor=pointer]
                  - row [ref=e281]:
                    - cell "A-14" [ref=e282]
                    - cell [ref=e283]:
                      - strong [ref=e284]: Chá de senhoras — inscrições abertas
                    - cell "Grupos específicos Geral" [ref=e285]: Grupos específicosGeral
                    - cell "Igreja de Vila Constância" [ref=e286]
                    - cell "03/12/2026" [ref=e287]
                    - cell "6" [ref=e288]
                    - cell "33%" [ref=e289]
                    - cell [ref=e290]:
                      - button "Detalhe" [ref=e293] [cursor=pointer]
                      - button "Registrar ciência" [ref=e297] [cursor=pointer]
                  - row [ref=e299]:
                    - cell "A-15" [ref=e300]
                    - cell [ref=e301]:
                      - strong [ref=e302]: Vigília de jovens — confirmação de participação
                    - cell "Grupos específicos Geral" [ref=e303]: Grupos específicosGeral
                    - cell "Igreja de Vila Constância" [ref=e304]
                    - cell "04/12/2026" [ref=e305]
                    - cell "6" [ref=e306]
                    - cell "50%" [ref=e307]
                    - cell [ref=e308]:
                      - button "Detalhe" [ref=e311] [cursor=pointer]
                      - button "Registrar ciência" [ref=e315] [cursor=pointer]
    - generic:
      - generic "Notificações"
    - button "Abrir contexto de demonstração" [ref=e317] [cursor=pointer]:
      - generic [ref=e319]: Contexto
  - dialog "Novo aviso" [ref=e321]:
    - generic [ref=e324]:
      - generic [ref=e325]: Novo aviso
      - button [ref=e327] [cursor=pointer]
    - generic [ref=e331]:
      - generic [ref=e332]:
        - generic [ref=e333]: Título do aviso
        - textbox "Título do aviso" [active] [ref=e334]: Aviso E2E de assembleia
      - generic [ref=e335]:
        - generic [ref=e336]: Audiência
        - generic [ref=e337] [cursor=pointer]:
          - combobox "Toda a igreja" [ref=e338]
          - button "dropdown trigger" [ref=e339]
      - generic [ref=e342]:
        - generic [ref=e343]: Unidade de alcance
        - generic [ref=e344] [cursor=pointer]:
          - combobox "Administração principal" [ref=e345]
          - button "dropdown trigger" [ref=e346]
      - generic [ref=e349]:
        - generic [ref=e350]: Departamento
        - generic [ref=e351] [cursor=pointer]:
          - combobox "Geral / institucional" [ref=e352]
          - button "dropdown trigger" [ref=e353]
      - generic [ref=e356]:
        - generic [ref=e357]: Data de publicação
        - textbox "Data de publicação" [ref=e358]: 2026-12-03
      - paragraph [ref=e359]: O aviso alcança a audiência escolhida na unidade e nas igrejas vinculadas; a ciência começa em 0%.
      - button "Publicar aviso" [ref=e363] [cursor=pointer]
```

# Test source

```ts
  3   | 
  4   | test.describe('auth simulada, feedback e erros', () => {
  5   |   test('sair leva ao login e entrar restaura a sessão com o perfil escolhido', async ({ page }) => {
  6   |     await page.goto('/gestao/inicio');
  7   |     await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  8   | 
  9   |     await openUserMenu(page);
  10  |     await page.getByRole('button', { name: /Sair/ }).click();
  11  |     await expect(page).toHaveURL(/\/entrar\?motivo=anon/);
  12  |     await expect(page.getByRole('heading', { name: 'Acessar a gestão da igreja' })).toBeVisible();
  13  |     await expect(page.getByText('Você saiu da sua sessão')).toBeVisible();
  14  | 
  15  |     // sessão anônima não acessa o backoffice
  16  |     await page.goto('/gestao/pessoas');
  17  |     await expect(page).toHaveURL(/\/entrar/);
  18  | 
  19  |     await openLoginDemo(page);
  20  |     await page.locator('#login-level').selectOption('igreja');
  21  |     await page.locator('#login-role').selectOption('tesouraria');
  22  |     await expect(page.getByText(/Painel financeiro, lançamentos/i)).toBeVisible();
  23  |     await page.getByRole('button', { name: 'Entrar' }).click();
  24  |     await expect(page).toHaveURL(/\/gestao\/inicio/);
  25  |     await expect(page.locator('.page-header').getByText(/Tesouraria · Igreja/)).toBeVisible();
  26  |   });
  27  | 
  28  |   test('seletor global sincroniza o perfil exibido no login antes de entrar', async ({ page }) => {
  29  |     await page.goto('/entrar');
  30  |     await chooseLevel(page, 'Igreja');
  31  |     await chooseRole(page, 'Tesouraria');
  32  |     await closeMockDock(page);
  33  |     await openLoginDemo(page);
  34  | 
  35  |     await expect(page.locator('#login-level')).toHaveValue('igreja');
  36  |     await expect(page.locator('#login-role')).toHaveValue('tesouraria');
  37  |     await page.getByRole('button', { name: 'Entrar' }).click();
  38  |     await expect(page).toHaveURL(/\/gestao\/inicio/);
  39  |     await expect(page.locator('.page-header').getByText(/Tesouraria · Igreja/)).toBeVisible();
  40  |   });
  41  | 
  42  |   test('sessão expirada exibe aviso específico no login', async ({ page }) => {
  43  |     await page.goto('/entrar?motivo=expirada');
  44  |     await expect(page.getByRole('alert')).toContainText('Sua sessão expirou');
  45  | 
  46  |     await openLoginDemo(page);
  47  |     await page.getByRole('button', { name: 'Entrar' }).click();
  48  |     await expect(page).toHaveURL(/\/gestao\/inicio/);
  49  |   });
  50  | 
  51  |   test('rota inválida mostra estado de não encontrada dentro do shell', async ({ page }) => {
  52  |     await page.goto('/gestao/esta-rota-nao-existe');
  53  |     await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible();
  54  |     await expect(page.getByText(/Verifique o endereço digitado/)).toBeVisible();
  55  |     await page.getByRole('link', { name: 'Voltar ao início' }).click();
  56  |     await expect(page).toHaveURL(/\/gestao\/inicio/);
  57  |   });
  58  | 
  59  |   test('mutação emite toast central e modo erro bloqueia escrita com feedback', async ({ page }) => {
  60  |     await loginAs(page, 'tesouraria-local');
  61  |     await page.goto('/gestao/tesouraria/lancamentos');
  62  |     await page.getByRole('button', { name: 'Novo lançamento' }).click();
  63  |     await page.locator('#tx-description').fill('Oferta toast E2E');
  64  |     await page.getByRole('button', { name: 'Criar lançamento' }).click();
  65  |     const successToast = page.locator('.toast').first();
  66  |     await expect(successToast).toBeVisible();
  67  |     await expect(successToast).toContainText('Concluído');
  68  |     await expect(successToast).toContainText(/Lançamento L-.*criado/);
  69  |     await expect(page.locator('tbody tr', { hasText: 'Oferta toast E2E' })).toBeVisible();
  70  | 
  71  |     // modo erro: escrita bloqueada + toast de falha
  72  |     await chooseSimulation(page, 'erro');
  73  |     await closeMockDock(page);
  74  |     await page.getByRole('button', { name: 'Novo lançamento' }).click();
  75  |     await page.locator('#tx-description').fill('Nunca deve aparecer');
  76  |     await page.getByRole('button', { name: 'Criar lançamento' }).click();
  77  |     const errorToast = page.locator('.toast--error').first();
  78  |     await expect(errorToast).toBeVisible();
  79  |     await expect(errorToast).toContainText('Erro');
  80  |     await expect(errorToast).toContainText('Não foi possível concluir a ação');
  81  | 
  82  |     await page.getByRole('button', { name: 'Tentar novamente' }).click();
  83  |     await expect(page.locator('tbody tr', { hasText: 'Nunca deve aparecer' })).toHaveCount(0);
  84  |   });
  85  | 
  86  | 
  87  |   test('banner offline aparece e some conforme o estado da conexão', async ({ page }) => {
  88  |     await page.goto('/gestao/inicio');
  89  |     await expect(page.getByText('Sem conexão com a internet.')).toHaveCount(0);
  90  | 
  91  |     await page.context().setOffline(true);
  92  |     await expect(page.getByText('Sem conexão com a internet.')).toBeVisible();
  93  |     await expect(page.getByRole('status').filter({ hasText: 'Algumas ações podem falhar' })).toBeVisible();
  94  | 
  95  |     await page.context().setOffline(false);
  96  |     await expect(page.getByText('Sem conexão com a internet.')).toHaveCount(0);
  97  |   });
  98  | 
  99  |   test('avisos: criar com validação, detalhe com ciência por unidade e registro de ciência', async ({ page }) => {
  100 |     await page.goto('/gestao/avisos');
  101 |     await page.getByRole('button', { name: 'Novo aviso' }).click();
  102 |     await page.locator('#av-title').fill('Aviso E2E de assembleia');
> 103 |     await page.locator('#av-aud').selectOption('Toda a igreja');
      |                                   ^ Error: locator.selectOption: Error: Element is not a <select> element
  104 |     await page.getByRole('button', { name: 'Publicar aviso' }).click();
  105 |     await expect(page.getByText(/Aviso A-.* publicado/).first()).toBeVisible();
  106 | 
  107 |     const row = page.locator('tbody tr', { hasText: 'Aviso E2E de assembleia' });
  108 |     await expect(row).toBeVisible();
  109 |     await row.getByRole('button', { name: 'Detalhe' }).click();
  110 |     await expect(page.getByText('Ciência por unidade')).toBeVisible();
  111 |     await expect(page.getByText(/destinatários/).first()).toBeVisible();
  112 |     await page.keyboard.press('Escape');
  113 | 
  114 |     const antes = await row.locator('td').nth(6).textContent();
  115 |     await row.getByRole('button', { name: 'Registrar ciência' }).click();
  116 |     await expect(row.locator('td').nth(6)).not.toHaveText(antes ?? '');
  117 |   });
  118 | });
  119 | 
```