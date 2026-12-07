# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: gestao.spec.ts >> backoffice mockado >> confirma escala apenas em memória
- Location: e2e/gestao.spec.ts:96:3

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
          - button "Sede do Ministério Setor 01" [ref=f1e111] [cursor=pointer]:
            - generic [ref=f1e112]:
              - generic [ref=f1e113]: Sede do Ministério
              - generic [ref=f1e114]: Setor 01
          - button "Buscar página, pessoa ou ação" [ref=f1e117] [cursor=pointer]:
            - generic [ref=f1e121]: Buscar página, pessoa ou ação…
            - generic [ref=f1e122]: ⌘K
          - button "Abrir menu da conta de Lucas Martinelli" [ref=f1e124] [cursor=pointer]:
            - generic [ref=f1e125]:
              - strong [ref=f1e126]: Lucas Martinelli
              - generic [ref=f1e127]: Administração geral
            - generic [aria-hidden] [ref=f1e128]: LM
        - main [ref=f1e131]:
          - generic [ref=f1e132]:
            - generic "Escalas" [ref=f1e133]:
              - generic [ref=f1e134]:
                - generic [ref=f1e135]:
                  - heading "Escalas" [level=1] [ref=f1e136]
                  - paragraph [ref=f1e137]: Monte a escala do coletivo, publique para os participantes e acompanhe confirmações e substituições.
                - button " Montar escala" [ref=f1e141] [cursor=pointer]:
                  - generic [ref=f1e142]: 
                  - generic [ref=f1e143]: Montar escala
            - generic [ref=f1e144]:
              - generic [ref=f1e145]:
                - heading "Participação dos coletivos nos próximos cultos" [level=2] [ref=f1e146]
                - generic [ref=f1e147]: escalas publicadas e rascunhos
              - paragraph [ref=f1e148]: Leitura derivada das escalas publicadas e rascunhos. Nos cultos de domingo todos os grupos cantam — o que se escala é quem representa cada grupo (regente e vocais); exceções e eventos especiais são tratados pelo líder de cada grupo.
              - article [ref=f1e150]:
                - strong [ref=f1e151]: Escola bíblica dominical
                - generic [ref=f1e152]: 06/12/2026
                - paragraph [ref=f1e153]:
                  - text: EBD — classe de adultos
                  - generic [ref=f1e154]: · 1/1 confirmadas
            - table [ref=f1e156]:
              - rowgroup [ref=f1e157]:
                - row [ref=f1e158]:
                  - columnheader "ID" [ref=f1e159]
                  - columnheader "Data" [ref=f1e160]
                  - columnheader "Evento" [ref=f1e161]
                  - columnheader "Função" [ref=f1e162]
                  - columnheader "Pessoa" [ref=f1e163]
                  - columnheader "Status" [ref=f1e164]
                  - columnheader "Ações" [ref=f1e165]
              - rowgroup [ref=f1e166]:
                - row [ref=f1e167]:
                  - cell "ES-906" [ref=f1e168]
                  - cell "06/12/2026" [ref=f1e169]
                  - cell [ref=f1e170]:
                    - strong [ref=f1e171]: Culto de celebração
                    - text: Sede do Ministério
                  - cell "Recepção" [ref=f1e172]
                  - cell "Cícero Botelho Reis" [ref=f1e173]
                  - cell "confirmada" [ref=f1e174]
                  - cell [ref=f1e178]:
                    - button "Detalhe" [ref=f1e181] [cursor=pointer]
                    - button "Confirmar" [disabled] [ref=f1e185]
                - row [ref=f1e187]:
                  - cell "ES-930" [ref=f1e188]
                  - cell "06/12/2026" [ref=f1e189]
                  - cell [ref=f1e190]:
                    - strong [ref=f1e191]: Escola bíblica dominical
                    - text: Sede do Ministério
                  - cell "Professor" [ref=f1e192]
                  - cell "Ana Beatriz Souza" [ref=f1e193]
                  - cell "confirmada" [ref=f1e194]
                  - cell [ref=f1e198]:
                    - button "Detalhe" [ref=f1e201] [cursor=pointer]
                    - button "Confirmar" [disabled] [ref=f1e205]
  - generic:
    - generic "Notificações"
  - button "Abrir contexto de demonstração" [ref=f1e207] [cursor=pointer]:
    - generic [ref=f1e209]: Contexto
```

# Test source

```ts
  1   | import { expect, test } from '@playwright/test';
  2   | import { chooseLevel, chooseRole, loginAs, openMockDock } from './helpers';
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
  19  |     await page.getByRole('button', { name: 'Entrar no protótipo' }).click();
  20  |     await expect(page).toHaveURL(/\/gestao\/inicio/);
  21  |     // clicar fora (no caso, entrar) fecha o painel, como popover padrão
  22  |     await expect(page.locator('#mock-context-panel')).toHaveCount(0);
  23  |     await trigger.click();
  24  |     await expect(page.locator('#level-select')).toBeVisible();
  25  | 
  26  |     await page.getByRole('link', { name: 'Pessoas', exact: true }).click();
  27  |     await expect(page).toHaveURL(/\/gestao\/pessoas/);
  28  |     await trigger.click();
  29  |     await expect(page.locator('#role-select')).toBeVisible();
  30  | 
  31  |     const content = page.locator('.content');
  32  |     const measure = () => content.evaluate(el => {
  33  |       const rect = el.getBoundingClientRect();
  34  |       return { x: rect.x, y: rect.y, width: rect.width, height: rect.height, scrollHeight: el.scrollHeight };
  35  |     });
  36  |     const expanded = await measure();
  37  |     await page.getByRole('button', { name: 'Fechar contexto de demonstração' }).click();
  38  |     await expect(page.locator('#mock-context-panel')).toHaveCount(0);
  39  |     const collapsed = await measure();
  40  |     expect(collapsed).toEqual(expanded);
  41  | 
  42  |     await trigger.click();
  43  |     await expect(page.locator('#mock-context-panel')).toBeVisible();
  44  |     expect(await measure()).toEqual(expanded);
  45  |   });
  46  | 
  47  |   test('adapta a navegação quando nível e perfil mockados mudam', async ({ page }) => {
  48  |     await page.goto('/gestao/inicio');
  49  |     await expect(page.getByText(/Administração geral · Sede do Ministério/).first()).toBeVisible();
  50  |     await expect(page.getByRole('link', { name: 'Acessos' })).toBeVisible();
  51  | 
  52  |     await chooseLevel(page, 'Igreja');
  53  |     await chooseRole(page, 'Líder de grupo');
  54  | 
  55  |     await expect(page.getByText(/Líder de grupo · Igreja/).first()).toBeVisible();
  56  |     await expect(page.getByRole('link', { name: 'Escalas', exact: true })).toBeVisible();
  57  |     await expect(page.getByRole('link', { name: 'Acessos' })).toHaveCount(0);
  58  |     await expect(page.getByRole('link', { name: 'Painel financeiro' })).toHaveCount(0);
  59  |     await expect(page.getByRole('link', { name: 'Pessoas', exact: true })).toHaveCount(0);
  60  |   });
  61  | 
  62  |   test('o mesmo perfil ajusta menus administrativos conforme o nível, mantendo Acessos', async ({ page }) => {
  63  |     await loginAs(page, 'secretaria-principal');
  64  |     await page.goto('/gestao/inicio');
  65  |     await expect(page.getByRole('link', { name: 'Unidades', exact: true })).toBeVisible();
  66  |     await expect(page.getByRole('link', { name: 'Acessos' })).toBeVisible();
  67  | 
  68  |     // SPEC-F02 §9: secretaria gerencia acessos em qualquer nível da delegação
  69  |     await chooseLevel(page, 'Sede Setorial');
  70  |     await expect(page.getByRole('link', { name: 'Unidades', exact: true })).toBeVisible();
  71  |     await expect(page.getByRole('link', { name: 'Acessos' })).toBeVisible();
  72  | 
  73  |     await chooseLevel(page, 'Igreja');
  74  |     await expect(page.getByRole('link', { name: 'Unidades', exact: true })).toHaveCount(0);
  75  |     // SPEC-F26: a emissão de relatórios do próprio escopo não depende de permissão superior
  76  |     await expect(page.getByRole('link', { name: 'Relatórios' })).toBeVisible();
  77  |     await expect(page.getByRole('link', { name: 'Acessos' })).toBeVisible();
  78  |     await expect(page.getByRole('link', { name: 'Pessoas', exact: true })).toBeVisible();
  79  |   });
  80  | 
  81  |   test('exibe estado de acesso não autorizado ao abrir URL fora do perfil', async ({ page }) => {
  82  |     await page.goto('/gestao/inicio');
  83  |     await chooseLevel(page, 'Igreja');
  84  |     await chooseRole(page, 'Líder de grupo');
  85  | 
  86  |     await page.evaluate(() => {
  87  |       history.pushState({}, '', '/gestao/pessoas');
  88  |       window.dispatchEvent(new PopStateEvent('popstate'));
  89  |     });
  90  | 
  91  |     await expect(page).toHaveURL(/\/gestao\/sem-acesso/);
  92  |     await expect(page.getByRole('heading', { name: /Acesso não autorizado/ })).toBeVisible();
  93  |     await expect(page.getByText(/não tem permissão para acessar esta área/)).toBeVisible();
  94  |   });
  95  | 
  96  |   test('confirma escala apenas em memória', async ({ page }) => {
  97  |     await page.goto('/gestao/escalas');
  98  |     const action = page.locator('button:not([disabled])', { hasText: 'Confirmar' }).first();
> 99  |     await action.click();
      |                  ^ Error: locator.click: Test timeout of 30000ms exceeded.
  100 |     await expect(page.getByText(/Escala ES-\d+ confirmada/).first()).toBeVisible();
  101 |   });
  102 | 
  103 |   test('filtra registros pelo recorte do nível selecionado', async ({ page }) => {
  104 |     await page.goto('/gestao/pessoas');
  105 |     await expect(page.locator('tbody tr')).toHaveCount(35);
  106 |     await expect(page.getByText('Maria Fernanda Ribeiro').first()).toBeVisible();
  107 | 
  108 |     await chooseLevel(page, 'Igreja');
  109 | 
  110 |     await expect(page.locator('tbody tr')).toHaveCount(19);
  111 |     await expect(page.getByText('Maria Fernanda Ribeiro').first()).toBeVisible();
  112 |     await expect(page.getByText('Carlos Eduardo Rocha')).toHaveCount(0);
  113 | 
  114 |     await chooseLevel(page, 'Sede Setorial');
  115 |     await expect(page.locator('tbody tr')).toHaveCount(31);
  116 |     await expect(page.getByText('Rute Almeida Nogueira')).toBeVisible();
  117 |     await expect(page.getByText('Carlos Eduardo Rocha')).toHaveCount(0);
  118 |   });
  119 | 
  120 |   test('limita o recorte local e bloqueia ação sensível fora do perfil', async ({ page }) => {
  121 |     await loginAs(page, 'secretaria-local');
  122 |     await page.goto('/gestao/pessoas');
  123 |     await openMockDock(page);
  124 |     await expect(page.locator('#unit-select')).toHaveCount(0);
  125 |     await expect(page.locator('.topbar-unit')).toContainText('Igreja de Vila Constância');
  126 |     await expect(page.locator('tbody tr')).toHaveCount(19);
  127 | 
  128 |     await loginAs(page, 'admin-instancia');
  129 |     await page.goto('/gestao/solicitacoes');
  130 |     await expect(page.getByRole('button', { name: /Aprovar/ })).toHaveCount(0);
  131 |     await expect(page.getByText('Aguardando terceiros')).toBeVisible();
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
```