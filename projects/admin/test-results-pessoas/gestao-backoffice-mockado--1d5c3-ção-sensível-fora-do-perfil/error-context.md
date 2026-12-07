# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: gestao.spec.ts >> backoffice mockado >> limita o recorte local e bloqueia ação sensível fora do perfil
- Location: e2e/gestao.spec.ts:120:3

# Error details

```
Error: expect(locator).toBeDisabled() failed

Locator: getByRole('button', { name: /Aprovar/ }).first()
Expected: disabled
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeDisabled" getByRole('button', { name: /Aprovar/ }).first() with timeout 5000ms
  - waiting for getByRole('button', { name: /Aprovar/ }).first()

```

# Page snapshot

```yaml
- generic [ref=f4e2]:
  - generic [ref=f4e3]:
    - link "Pular para o conteúdo" [ref=f4e4] [cursor=pointer]:
      - /url: "#conteudo-principal"
    - generic [ref=f4e5]:
      - complementary "Navegação principal" [ref=f4e6]:
        - link [ref=f4e8] [cursor=pointer]:
          - /url: /gestao/inicio
          - img "Assembleia de Deus em São Paulo — Ministério do Belém" [ref=f4e9]
        - navigation [ref=f4e10]:
          - generic [ref=f4e11]:
            - heading "Principal" [level=2] [ref=f4e12]
            - link "Início" [ref=f4e13] [cursor=pointer]:
              - /url: /gestao/inicio
          - generic [ref=f4e18]:
            - heading "Secretaria" [level=2] [ref=f4e19]
            - link "Pessoas" [ref=f4e20] [cursor=pointer]:
              - /url: /gestao/pessoas
            - link "Solicitações" [ref=f4e27] [cursor=pointer]:
              - /url: /gestao/solicitacoes
            - link "Documentos" [ref=f4e32] [cursor=pointer]:
              - /url: /gestao/documentos
            - link "Batismo" [ref=f4e37] [cursor=pointer]:
              - /url: /gestao/batismo
          - generic [ref=f4e42]:
            - heading "Operação" [level=2] [ref=f4e43]
            - link "Agenda" [ref=f4e44] [cursor=pointer]:
              - /url: /gestao/agenda
            - link "Grupos" [ref=f4e48] [cursor=pointer]:
              - /url: /gestao/grupos
            - link "Escalas" [ref=f4e55] [cursor=pointer]:
              - /url: /gestao/escalas
            - link "EBD" [ref=f4e60] [cursor=pointer]:
              - /url: /gestao/ebd
            - link "Avisos" [ref=f4e64] [cursor=pointer]:
              - /url: /gestao/avisos
          - generic [ref=f4e69]:
            - heading "Tesouraria" [level=2] [ref=f4e70]
            - link "Painel financeiro" [ref=f4e71] [cursor=pointer]:
              - /url: /gestao/tesouraria/painel
            - link "Lançamentos" [ref=f4e76] [cursor=pointer]:
              - /url: /gestao/tesouraria/lancamentos
            - link "Prestação de contas" [ref=f4e81] [cursor=pointer]:
              - /url: /gestao/tesouraria/prestacao-contas
          - generic [ref=f4e87]:
            - heading "Administração" [level=2] [ref=f4e88]
            - link "Unidades" [ref=f4e89] [cursor=pointer]:
              - /url: /gestao/estrutura/unidades
            - link "Acessos" [ref=f4e95] [cursor=pointer]:
              - /url: /gestao/estrutura/acessos
            - link "Relatórios" [ref=f4e100] [cursor=pointer]:
              - /url: /gestao/relatorios
        - generic [ref=f4e104]:
          - generic [ref=f4e105]: Perfil
          - strong [ref=f4e106]: Administração geral · Sede do Ministério
      - generic [ref=f4e107]:
        - banner [ref=f4e108]:
          - button "Sede do Ministério Setor 01" [ref=f4e111] [cursor=pointer]:
            - generic [ref=f4e112]:
              - generic [ref=f4e113]: Sede do Ministério
              - generic [ref=f4e114]: Setor 01
          - button "Buscar página, pessoa ou ação" [ref=f4e117] [cursor=pointer]:
            - generic [ref=f4e121]: Buscar página, pessoa ou ação…
            - generic [ref=f4e122]: ⌘K
          - button "Abrir menu da conta de Lucas Martinelli" [ref=f4e124] [cursor=pointer]:
            - generic [ref=f4e125]:
              - strong [ref=f4e126]: Lucas Martinelli
              - generic [ref=f4e127]: Administração geral
            - generic [aria-hidden] [ref=f4e128]: LM
        - main [ref=f4e131]:
          - generic [ref=f4e132]:
            - generic "Solicitações" [ref=f4e133]:
              - generic [ref=f4e135]:
                - heading "Solicitações" [level=1] [ref=f4e136]
                - paragraph [ref=f4e137]: 6 em andamento · nenhuma requer sua ação.
            - tablist "Visões operacionais" [ref=f4e138]:
              - tab "Em andamento 6" [selected] [ref=f4e139] [cursor=pointer]:
                - generic [ref=f4e140]: Em andamento
                - generic [ref=f4e141]: "6"
              - tab "Requerem minha ação 0" [ref=f4e142] [cursor=pointer]:
                - generic [ref=f4e143]: Requerem minha ação
                - generic [ref=f4e144]: "0"
              - tab "Aguardando terceiros 6" [ref=f4e145] [cursor=pointer]:
                - generic [ref=f4e146]: Aguardando terceiros
                - generic [ref=f4e147]: "6"
              - tab "Aprovadas 1" [ref=f4e148] [cursor=pointer]:
                - generic [ref=f4e149]: Aprovadas
                - generic [ref=f4e150]: "1"
              - tab "Devolvidas 1" [ref=f4e151] [cursor=pointer]:
                - generic [ref=f4e152]: Devolvidas
                - generic [ref=f4e153]: "1"
              - tab "Todas 8" [ref=f4e154] [cursor=pointer]:
                - generic [ref=f4e155]: Todas
                - generic [ref=f4e156]: "8"
            - generic "Busca e filtros" [ref=f4e157]:
              - searchbox "Buscar solicitações" [ref=f4e159]
              - generic [ref=f4e160]:
                - button "Tipo" [ref=f4e161] [cursor=pointer]:
                  - text: Tipo
                  - generic [aria-hidden] [ref=f4e162]: 
                - button "Situação" [ref=f4e163] [cursor=pointer]:
                  - text: Situação
                  - generic [aria-hidden] [ref=f4e164]: 
                - button "Etapa" [ref=f4e165] [cursor=pointer]:
                  - text: Etapa
                  - generic [aria-hidden] [ref=f4e166]: 
                - button "Responsável" [ref=f4e167] [cursor=pointer]:
                  - text: Responsável
                  - generic [aria-hidden] [ref=f4e168]: 
                - button "Período" [ref=f4e169] [cursor=pointer]:
                  - text: Período
                  - generic [aria-hidden] [ref=f4e170]: 
              - button "Mais recentes" [ref=f4e171] [cursor=pointer]
              - generic [ref=f4e173]: 6 de 8 solicitações
            - region "Lista de solicitações" [ref=f4e174]:
              - table [ref=f4e175]:
                - rowgroup [ref=f4e176]:
                  - row [ref=f4e177]:
                    - columnheader "Solicitação" [ref=f4e178]
                    - columnheader "Etapa atual" [ref=f4e179]
                    - columnheader "Abertura" [ref=f4e180]
                    - columnheader "Ações" [ref=f4e181]
                - rowgroup [ref=f4e182]:
                  - row [ref=f4e183] [cursor=pointer]:
                    - cell "Indicação ao ministério Tiago Henrique Ferreira S-1046 · Igreja Betel" [ref=f4e184]:
                      - generic [ref=f4e190]:
                        - strong [ref=f4e191]: Indicação ao ministério
                        - generic [ref=f4e192]: Tiago Henrique Ferreira
                        - generic [ref=f4e193]: S-1046 · Igreja Betel
                    - cell "Em análise na Igreja de origem Com a Igreja de origem" [ref=f4e194]:
                      - generic [ref=f4e195]:
                        - generic [ref=f4e196]: Em análise na Igreja de origem
                        - generic [ref=f4e198]: Com a Igreja de origem
                    - cell "02/12 2026" [ref=f4e199]:
                      - time [ref=f4e200]: 02/12
                      - generic [ref=f4e201]: "2026"
                    - cell [ref=f4e202]:
                      - button "Abrir detalhes de Indicação ao ministério de Tiago Henrique Ferreira" [ref=f4e204]
                  - row [ref=f4e207] [cursor=pointer]:
                    - cell "Ata de batismo Marcos Vinícius Teles S-1045 · Igreja de Vila Constância" [ref=f4e208]:
                      - generic [ref=f4e214]:
                        - strong [ref=f4e215]: Ata de batismo
                        - generic [ref=f4e216]: Marcos Vinícius Teles
                        - generic [ref=f4e217]: S-1045 · Igreja de Vila Constância
                    - cell "Em análise na Igreja de origem Com a Igreja de origem" [ref=f4e218]:
                      - generic [ref=f4e219]:
                        - generic [ref=f4e220]: Em análise na Igreja de origem
                        - generic [ref=f4e222]: Com a Igreja de origem
                    - cell "01/12 2026" [ref=f4e223]:
                      - time [ref=f4e224]: 01/12
                      - generic [ref=f4e225]: "2026"
                    - cell [ref=f4e226]:
                      - button "Abrir detalhes de Ata de batismo de Marcos Vinícius Teles" [ref=f4e228]
                  - row [ref=f4e231] [cursor=pointer]:
                    - cell "Declaração de vínculo João Pedro Santos S-1043 · Igreja de Vila Constância" [ref=f4e232]:
                      - generic [ref=f4e239]:
                        - strong [ref=f4e240]: Declaração de vínculo
                        - generic [ref=f4e241]: João Pedro Santos
                        - generic [ref=f4e242]: S-1043 · Igreja de Vila Constância
                    - cell "Em análise na Igreja de origem Com a Igreja de origem" [ref=f4e243]:
                      - generic [ref=f4e244]:
                        - generic [ref=f4e245]: Em análise na Igreja de origem
                        - generic [ref=f4e247]: Com a Igreja de origem
                    - cell "30/11 2026" [ref=f4e248]:
                      - time [ref=f4e249]: 30/11
                      - generic [ref=f4e250]: "2026"
                    - cell [ref=f4e251]:
                      - button "Abrir detalhes de Declaração de vínculo de João Pedro Santos" [ref=f4e253]
                  - row [ref=f4e256] [cursor=pointer]:
                    - cell "Carta de transferência Maria Fernanda Ribeiro S-1042 · Igreja de Vila Constância → Igreja Monte Horebe" [ref=f4e257]:
                      - generic [ref=f4e263]:
                        - strong [ref=f4e264]: Carta de transferência
                        - generic [ref=f4e265]: Maria Fernanda Ribeiro
                        - generic [ref=f4e266]: S-1042 · Igreja de Vila Constância → Igreja Monte Horebe
                    - cell "Em análise na Igreja de origem Com a Igreja de origem" [ref=f4e267]:
                      - generic [ref=f4e268]:
                        - generic [ref=f4e269]: Em análise na Igreja de origem
                        - generic [ref=f4e271]: Com a Igreja de origem
                    - cell "29/11 2026" [ref=f4e272]:
                      - time [ref=f4e273]: 29/11
                      - generic [ref=f4e274]: "2026"
                    - cell [ref=f4e275]:
                      - button "Abrir detalhes de Carta de transferência de Maria Fernanda Ribeiro" [ref=f4e277]
                  - row [ref=f4e280] [cursor=pointer]:
                    - cell "Indicação ao ministério Solange Aparecida Diniz S-1047 · Igreja Betel" [ref=f4e281]:
                      - generic [ref=f4e287]:
                        - strong [ref=f4e288]: Indicação ao ministério
                        - generic [ref=f4e289]: Solange Aparecida Diniz
                        - generic [ref=f4e290]: S-1047 · Igreja Betel
                    - cell "Aguardando parecer da Sede Setorial Com a Sede Setorial Cidade Ademar" [ref=f4e291]:
                      - generic [ref=f4e292]:
                        - generic [ref=f4e293]: Aguardando parecer da Sede Setorial
                        - generic [ref=f4e295]: Com a Sede Setorial Cidade Ademar
                    - cell "24/11 2026" [ref=f4e296]:
                      - time [ref=f4e297]: 24/11
                      - generic [ref=f4e298]: "2026"
                    - cell [ref=f4e299]:
                      - button "Abrir detalhes de Indicação ao ministério de Solange Aparecida Diniz" [ref=f4e301]
                  - row [ref=f4e304] [cursor=pointer]:
                    - cell "Indicação ao ministério Cícero Botelho Reis S-1048 · Sede do Ministério" [ref=f4e305]:
                      - generic [ref=f4e311]:
                        - strong [ref=f4e312]: Indicação ao ministério
                        - generic [ref=f4e313]: Cícero Botelho Reis
                        - generic [ref=f4e314]: S-1048 · Sede do Ministério
                    - cell "Aguardando registro da Sede do Ministério Com a Sede do Ministério" [ref=f4e315]:
                      - generic [ref=f4e316]:
                        - generic [ref=f4e317]: Aguardando registro da Sede do Ministério
                        - generic [ref=f4e319]: Com a Sede do Ministério
                    - cell "18/11 2026" [ref=f4e320]:
                      - time [ref=f4e321]: 18/11
                      - generic [ref=f4e322]: "2026"
                    - cell [ref=f4e323]:
                      - button "Abrir detalhes de Indicação ao ministério de Cícero Botelho Reis" [ref=f4e325]
  - generic:
    - generic "Notificações"
  - button "Abrir contexto de demonstração" [ref=f4e328] [cursor=pointer]:
    - generic [ref=f4e330]: Contexto
```

# Test source

```ts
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
  99  |     await action.click();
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
> 130 |     await expect(page.getByRole('button', { name: /Aprovar/ })).toHaveCount(0);
      |                                                                         ^ Error: expect(locator).toBeDisabled() failed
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
  200 | 
  201 |     await expect(page.getByText('Pessoa E2E')).toBeVisible();
  202 |     await expect(page.locator('tbody tr')).toHaveCount(36);
  203 | 
  204 |     await openMockDock(page);
  205 |     await page.getByRole('button', { name: /Restaurar dados iniciais/ }).click();
  206 |     await expect(page.getByText('Restaurar dados iniciais?')).toBeVisible();
  207 |     await page.getByRole('button', { name: 'Confirmar restauração' }).click();
  208 |     await expect(page.locator('tbody tr')).toHaveCount(35);
  209 |     await expect(page.getByText(/Dados iniciais restaurados/).first()).toBeVisible();
  210 |   });
  211 | });
  212 | 
```