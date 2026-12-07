# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: gestao.spec.ts >> backoffice mockado >> confirma escala apenas em memória
- Location: e2e/gestao.spec.ts:97:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('button:not([disabled])').filter({ hasText: 'Confirmar' }).first()

```

# Page snapshot

```yaml
- generic [ref=f1e2]:
  - generic [ref=f1e3]:
    - link "Pular para o conteúdo" [ref=f1e4] [cursor=pointer]:
      - /url: "#conteudo-principal"
    - generic [ref=f1e5]:
      - complementary "Navegação principal" [ref=f1e6]:
        - link [ref=f1e8] [cursor=pointer]:
          - /url: /gestao/inicio
          - img "Assembleia de Deus em São Paulo — Ministério do Belém" [ref=f1e9]
        - navigation [ref=f1e10]:
          - generic [ref=f1e11]:
            - heading "Principal" [level=2] [ref=f1e12]
            - link "Início" [ref=f1e13] [cursor=pointer]:
              - /url: /gestao/inicio
          - generic [ref=f1e18]:
            - heading "Secretaria" [level=2] [ref=f1e19]
            - link "Pessoas" [ref=f1e20] [cursor=pointer]:
              - /url: /gestao/pessoas
            - link "Solicitações" [ref=f1e27] [cursor=pointer]:
              - /url: /gestao/solicitacoes
            - link "Documentos" [ref=f1e32] [cursor=pointer]:
              - /url: /gestao/documentos
            - link "Batismo" [ref=f1e37] [cursor=pointer]:
              - /url: /gestao/batismo
          - generic [ref=f1e42]:
            - heading "Operação" [level=2] [ref=f1e43]
            - link "Agenda" [ref=f1e44] [cursor=pointer]:
              - /url: /gestao/agenda
            - link "Grupos" [ref=f1e48] [cursor=pointer]:
              - /url: /gestao/grupos
            - link "Escalas" [ref=f1e55] [cursor=pointer]:
              - /url: /gestao/escalas
            - link "EBD" [ref=f1e60] [cursor=pointer]:
              - /url: /gestao/ebd
            - link "Avisos" [ref=f1e64] [cursor=pointer]:
              - /url: /gestao/avisos
          - generic [ref=f1e69]:
            - heading "Tesouraria" [level=2] [ref=f1e70]
            - link "Painel financeiro" [ref=f1e71] [cursor=pointer]:
              - /url: /gestao/tesouraria/painel
            - link "Lançamentos" [ref=f1e76] [cursor=pointer]:
              - /url: /gestao/tesouraria/lancamentos
            - link "Prestação de contas" [ref=f1e81] [cursor=pointer]:
              - /url: /gestao/tesouraria/prestacao-contas
          - generic [ref=f1e87]:
            - heading "Administração" [level=2] [ref=f1e88]
            - link "Unidades" [ref=f1e89] [cursor=pointer]:
              - /url: /gestao/estrutura/unidades
            - link "Acessos" [ref=f1e95] [cursor=pointer]:
              - /url: /gestao/estrutura/acessos
            - link "Relatórios" [ref=f1e100] [cursor=pointer]:
              - /url: /gestao/relatorios
        - generic [ref=f1e104]:
          - generic [ref=f1e105]: Perfil
          - strong [ref=f1e106]: Administração geral · Sede do Ministério
      - generic [ref=f1e107]:
        - banner [ref=f1e108]:
          - button "Sede do Ministério SETOR 1" [ref=f1e111] [cursor=pointer]:
            - generic [ref=f1e112]: Sede do Ministério
            - generic [ref=f1e114]: SETOR 1
          - button "Buscar página, pessoa ou ação… ⌘K" [ref=f1e115] [cursor=pointer]:
            - generic [ref=f1e119]: Buscar página, pessoa ou ação…
            - generic [ref=f1e120]: ⌘K
          - button "Abrir menu da conta" [ref=f1e122] [cursor=pointer]:
            - generic [ref=f1e123]:
              - strong [ref=f1e124]: Administração geral
              - generic [ref=f1e125]: Sede do Ministério
            - generic [aria-hidden] [ref=f1e126]: AG
        - main [ref=f1e129]:
          - generic [ref=f1e130]:
            - generic "Escalas" [ref=f1e131]:
              - generic [ref=f1e132]:
                - generic [ref=f1e133]:
                  - heading "Escalas" [level=1] [ref=f1e134]
                  - paragraph [ref=f1e135]: Monte a escala do coletivo, publique para os participantes e acompanhe confirmações e substituições.
                - button " Montar escala" [ref=f1e139] [cursor=pointer]:
                  - generic [ref=f1e140]: 
                  - generic [ref=f1e141]: Montar escala
            - generic [ref=f1e142]:
              - heading "Participação dos coletivos nos próximos cultos" [level=2] [ref=f1e143]
              - paragraph [ref=f1e144]: Leitura derivada das escalas publicadas e rascunhos. Nos cultos de domingo todos os grupos cantam — o que se escala é quem representa cada grupo (regente e vocais); exceções e eventos especiais são tratados pelo líder de cada grupo.
              - article [ref=f1e146]:
                - strong [ref=f1e147]: Escola bíblica dominical
                - generic [ref=f1e148]: 06/12/2026
                - paragraph [ref=f1e149]:
                  - text: EBD — classe de adultos
                  - generic [ref=f1e150]: · 1/1 confirmadas
            - table [ref=f1e152]:
              - rowgroup [ref=f1e153]:
                - row [ref=f1e154]:
                  - columnheader "ID" [ref=f1e155]
                  - columnheader "Data" [ref=f1e156]
                  - columnheader "Evento" [ref=f1e157]
                  - columnheader "Função" [ref=f1e158]
                  - columnheader "Pessoa" [ref=f1e159]
                  - columnheader "Status" [ref=f1e160]
                  - columnheader "Ações" [ref=f1e161]
              - rowgroup [ref=f1e162]:
                - row [ref=f1e163]:
                  - cell "ES-906" [ref=f1e164]
                  - cell "06/12/2026" [ref=f1e165]
                  - cell [ref=f1e166]:
                    - strong [ref=f1e167]: Culto de celebração
                    - text: Sede do Ministério
                  - cell "Recepção" [ref=f1e168]
                  - cell "Cícero Botelho Reis" [ref=f1e169]
                  - cell "confirmada" [ref=f1e170]
                  - cell [ref=f1e174]:
                    - button "Detalhe" [ref=f1e177] [cursor=pointer]
                    - button "Confirmar" [disabled] [ref=f1e181]
                - row [ref=f1e183]:
                  - cell "ES-930" [ref=f1e184]
                  - cell "06/12/2026" [ref=f1e185]
                  - cell [ref=f1e186]:
                    - strong [ref=f1e187]: Escola bíblica dominical
                    - text: Sede do Ministério
                  - cell "Professor" [ref=f1e188]
                  - cell "Ana Beatriz Souza" [ref=f1e189]
                  - cell "confirmada" [ref=f1e190]
                  - cell [ref=f1e194]:
                    - button "Detalhe" [ref=f1e197] [cursor=pointer]
                    - button "Confirmar" [disabled] [ref=f1e201]
  - generic:
    - generic "Notificações"
  - button "Abrir contexto de demonstração" [ref=f1e203] [cursor=pointer]:
    - generic [ref=f1e205]: Contexto
```

# Test source

```ts
  1   | import { expect, test } from '@playwright/test';
  2   | import { chooseLevel, chooseRole, loginAs, openMockDock, openUserMenu , openLoginDemo } from './helpers';
  3   | 
  4   | test.describe('backoffice mockado', () => {
  5   |   test('seletor de mocks é fixed, global e fora do fluxo de layout', async ({ page }) => {
  6   |     await page.goto('/entrar');
  7   |     const host = page.locator('app-mock-context-dock');
  8   |     const trigger = page.getByRole('button', { name: /Abrir contexto de demonstração/ });
  9   |     await expect(host).toHaveCSS('position', 'fixed');
  10  |     await expect(trigger).toBeVisible();
  11  | 
  12  |     await trigger.click();
  13  |     await expect(page.locator('#level-select')).toBeVisible();
  14  |     await expect(page.locator('#role-select')).toBeVisible();
  15  |     await expect(page.locator('#unit-select')).toHaveCount(0);
  16  |     await expect(page.locator('#profile-select')).toHaveCount(0);
  17  |     await expect(page.locator('.context-bar')).toHaveCount(0);
  18  | 
  19  |     await openLoginDemo(page);
  20  |     await page.getByRole('button', { name: 'Entrar' }).click();
  21  |     await expect(page).toHaveURL(/\/gestao\/inicio/);
  22  |     // clicar fora (no caso, entrar) fecha o painel, como popover padrão
  23  |     await expect(page.locator('#mock-context-panel')).toHaveCount(0);
  24  |     await trigger.click();
  25  |     await expect(page.locator('#level-select')).toBeVisible();
  26  | 
  27  |     await page.getByRole('link', { name: 'Pessoas', exact: true }).click();
  28  |     await expect(page).toHaveURL(/\/gestao\/pessoas/);
  29  |     await trigger.click();
  30  |     await expect(page.locator('#role-select')).toBeVisible();
  31  | 
  32  |     const content = page.locator('.content');
  33  |     const measure = () => content.evaluate(el => {
  34  |       const rect = el.getBoundingClientRect();
  35  |       return { x: rect.x, y: rect.y, width: rect.width, height: rect.height, scrollHeight: el.scrollHeight };
  36  |     });
  37  |     const expanded = await measure();
  38  |     await page.getByRole('button', { name: 'Fechar contexto de demonstração' }).click();
  39  |     await expect(page.locator('#mock-context-panel')).toHaveCount(0);
  40  |     const collapsed = await measure();
  41  |     expect(collapsed).toEqual(expanded);
  42  | 
  43  |     await trigger.click();
  44  |     await expect(page.locator('#mock-context-panel')).toBeVisible();
  45  |     expect(await measure()).toEqual(expanded);
  46  |   });
  47  | 
  48  |   test('adapta a navegação quando nível e perfil mockados mudam', async ({ page }) => {
  49  |     await page.goto('/gestao/inicio');
  50  |     await expect(page.getByText(/Administração geral · Sede do Ministério/).first()).toBeVisible();
  51  |     await expect(page.getByRole('link', { name: 'Acessos' })).toBeVisible();
  52  | 
  53  |     await chooseLevel(page, 'Igreja');
  54  |     await chooseRole(page, 'Líder de grupo');
  55  | 
  56  |     await expect(page.getByText(/Líder de grupo · Igreja/).first()).toBeVisible();
  57  |     await expect(page.getByRole('link', { name: 'Escalas', exact: true })).toBeVisible();
  58  |     await expect(page.getByRole('link', { name: 'Acessos' })).toHaveCount(0);
  59  |     await expect(page.getByRole('link', { name: 'Painel financeiro' })).toHaveCount(0);
  60  |     await expect(page.getByRole('link', { name: 'Pessoas', exact: true })).toHaveCount(0);
  61  |   });
  62  | 
  63  |   test('o mesmo perfil ajusta menus administrativos conforme o nível, mantendo Acessos', async ({ page }) => {
  64  |     await loginAs(page, 'secretaria-principal');
  65  |     await page.goto('/gestao/inicio');
  66  |     await expect(page.getByRole('link', { name: 'Unidades', exact: true })).toBeVisible();
  67  |     await expect(page.getByRole('link', { name: 'Acessos' })).toBeVisible();
  68  | 
  69  |     // SPEC-F02 §9: secretaria gerencia acessos em qualquer nível da delegação
  70  |     await chooseLevel(page, 'Sede Setorial');
  71  |     await expect(page.getByRole('link', { name: 'Unidades', exact: true })).toBeVisible();
  72  |     await expect(page.getByRole('link', { name: 'Acessos' })).toBeVisible();
  73  | 
  74  |     await chooseLevel(page, 'Igreja');
  75  |     await expect(page.getByRole('link', { name: 'Unidades', exact: true })).toHaveCount(0);
  76  |     // SPEC-F26: a emissão de relatórios do próprio escopo não depende de permissão superior
  77  |     await expect(page.getByRole('link', { name: 'Relatórios' })).toBeVisible();
  78  |     await expect(page.getByRole('link', { name: 'Acessos' })).toBeVisible();
  79  |     await expect(page.getByRole('link', { name: 'Pessoas', exact: true })).toBeVisible();
  80  |   });
  81  | 
  82  |   test('exibe estado de acesso não autorizado ao abrir URL fora do perfil', async ({ page }) => {
  83  |     await page.goto('/gestao/inicio');
  84  |     await chooseLevel(page, 'Igreja');
  85  |     await chooseRole(page, 'Líder de grupo');
  86  | 
  87  |     await page.evaluate(() => {
  88  |       history.pushState({}, '', '/gestao/pessoas');
  89  |       window.dispatchEvent(new PopStateEvent('popstate'));
  90  |     });
  91  | 
  92  |     await expect(page).toHaveURL(/\/gestao\/sem-acesso/);
  93  |     await expect(page.getByRole('heading', { name: /Acesso não autorizado/ })).toBeVisible();
  94  |     await expect(page.getByText(/não tem permissão para acessar esta área/)).toBeVisible();
  95  |   });
  96  | 
  97  |   test('confirma escala apenas em memória', async ({ page }) => {
  98  |     await page.goto('/gestao/escalas');
  99  |     const action = page.locator('button:not([disabled])', { hasText: 'Confirmar' }).first();
> 100 |     await action.click();
      |                  ^ Error: locator.click: Test timeout of 30000ms exceeded.
  101 |     await expect(page.getByText(/Escala ES-\d+ confirmada/).first()).toBeVisible();
  102 |   });
  103 | 
  104 |   test('filtra registros pelo recorte do nível selecionado', async ({ page }) => {
  105 |     await page.goto('/gestao/pessoas');
  106 |     await expect(page.locator('tbody tr')).toHaveCount(35);
  107 |     await expect(page.getByText('Maria Fernanda Ribeiro').first()).toBeVisible();
  108 | 
  109 |     await chooseLevel(page, 'Igreja');
  110 | 
  111 |     await expect(page.locator('tbody tr')).toHaveCount(19);
  112 |     await expect(page.getByText('Maria Fernanda Ribeiro').first()).toBeVisible();
  113 |     await expect(page.getByText('Carlos Eduardo Rocha')).toHaveCount(0);
  114 | 
  115 |     await chooseLevel(page, 'Sede Setorial');
  116 |     await expect(page.locator('tbody tr')).toHaveCount(31);
  117 |     await expect(page.getByText('Rute Almeida Nogueira')).toBeVisible();
  118 |     await expect(page.getByText('Carlos Eduardo Rocha')).toHaveCount(0);
  119 |   });
  120 | 
  121 |   test('limita o recorte local e bloqueia ação sensível fora do perfil', async ({ page }) => {
  122 |     await loginAs(page, 'secretaria-local');
  123 |     await page.goto('/gestao/pessoas');
  124 |     await openMockDock(page);
  125 |     await expect(page.locator('#unit-select')).toHaveCount(0);
  126 |     await expect(page.locator('.topbar-unit')).toContainText('Igreja de Vila Constância');
  127 |     await expect(page.locator('tbody tr')).toHaveCount(19);
  128 | 
  129 |     await loginAs(page, 'admin-instancia');
  130 |     await page.goto('/gestao/solicitacoes');
  131 |     await expect(page.getByRole('button', { name: /Aprovar/ }).first()).toBeDisabled();
  132 |   });
  133 | 
  134 |   test('drawer mobile fica acima do backdrop e fecha ao navegar', async ({ page }) => {
  135 |     await page.setViewportSize({ width: 375, height: 812 });
  136 |     await page.goto('/gestao/inicio');
  137 | 
  138 |     const toggle = page.getByRole('button', { name: 'Alternar navegação' });
  139 |     await toggle.click();
  140 |     await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  141 |     await expect(page.locator('.sidebar')).toHaveCSS('visibility', 'visible');
  142 | 
  143 |     await page.getByRole('link', { name: 'Pessoas', exact: true }).click();
  144 |     await expect(page).toHaveURL(/\/gestao\/pessoas/);
  145 |     await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  146 |     await expect(page.locator('.sidebar')).toHaveCSS('visibility', 'hidden');
  147 | 
  148 |     await toggle.click();
  149 |     await page.getByRole('button', { name: 'Fechar menu' }).click();
  150 |     await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  151 |   });
  152 | 
  153 |   test('topbar permanece opaca sobre o conteúdo durante a rolagem', async ({ page }) => {
  154 |     await page.goto('/gestao/inicio');
  155 |     await page.evaluate(() => window.scrollTo(0, 520));
  156 | 
  157 |     const layer = await page.locator('.topbar').evaluate(el => {
  158 |       const style = getComputedStyle(el);
  159 |       return { backgroundColor: style.backgroundColor, position: style.position, zIndex: style.zIndex };
  160 |     });
  161 | 
  162 |     expect(layer.position).toBe('sticky');
  163 |     expect(Number(layer.zIndex)).toBeGreaterThan(0);
  164 |     expect(layer.backgroundColor).not.toBe('transparent');
  165 |     expect(layer.backgroundColor).not.toMatch(/^rgba\(0,\s*0,\s*0,\s*0\)$/);
  166 |   });
  167 | 
  168 |   test('diálogos modais cobrem a navegação lateral e o chrome da topbar', async ({ page }) => {
  169 |     await page.goto('/gestao/pessoas');
  170 |     await page.getByRole('button', { name: 'Nova pessoa' }).click();
  171 |     await expect(page.locator('.p-dialog')).toBeVisible();
  172 | 
  173 |     const coverage = await page.evaluate(() => {
  174 |       const hitCoverage = (el: Element | null) => {
  175 |         if (!el) return 'missing';
  176 |         const rect = el.getBoundingClientRect();
  177 |         const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
  178 |         if (hit?.closest('.p-overlay-mask, .p-dialog')) return 'covered';
  179 |         return hit ? `${hit.tagName}.${String((hit as HTMLElement).className)}` : 'none';
  180 |       };
  181 | 
  182 |       return {
  183 |         sidebar: hitCoverage(document.querySelector('.nav-group a.is-active')),
  184 |         avatar: hitCoverage(document.querySelector('.topbar .user-avatar'))
  185 |       };
  186 |     });
  187 | 
  188 |     expect(coverage.sidebar).toBe('covered');
  189 |     expect(coverage.avatar).toBe('covered');
  190 |   });
  191 | 
  192 |   test('cadastra pessoa em memória e redefine as fixtures', async ({ page }) => {
  193 |     await page.goto('/gestao/pessoas');
  194 |     await expect(page.locator('tbody tr')).toHaveCount(35);
  195 | 
  196 |     await page.getByRole('button', { name: 'Nova pessoa' }).click();
  197 |     await page.getByLabel('Nome completo').fill('Pessoa E2E');
  198 |     await page.getByLabel('Telefone').fill('(11) 90000-9999');
  199 |     await page.getByRole('button', { name: 'Cadastrar pessoa' }).click();
  200 | 
```