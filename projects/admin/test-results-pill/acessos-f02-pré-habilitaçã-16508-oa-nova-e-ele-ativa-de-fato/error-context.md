# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: acessos-f02.spec.ts >> pré-habilitação (operador) >> wizard emite código uma única vez para pessoa nova e ele ativa de fato
- Location: e2e/acessos-f02.spec.ts:153:3

# Error details

```
Error: locator.selectOption: Error: Element is not a <select> element
Call log:
  - waiting for locator('#login-level')
    - locator resolved to <span pc18="" pc19="" data-p="" tabindex="0" role="combobox" id="login-level" aria-disabled="false" aria-expanded="false" class="p-select-label" data-pc-id="pc18 pc19" aria-haspopup="listbox" data-pc-section="label" aria-label="Sede do Ministério">…</span>
  - attempting select option action
    - waiting for element to be visible and enabled

```

# Page snapshot

```yaml
- generic [ref=f1e2]:
  - generic [ref=f1e6]:
    - complementary [ref=f1e7]:
      - generic [ref=f1e8]:
        - img "Brasão da AD Belém" [ref=f1e9]
        - generic [ref=f1e10]:
          - strong [ref=f1e11]: AD Belém
          - generic [ref=f1e12]: sistema de gestão
      - generic [ref=f1e13]:
        - generic [ref=f1e14]: Gestão da igreja
        - strong [ref=f1e15]: Secretaria, agenda, escalas e tesouraria em um só lugar.
        - paragraph [ref=f1e16]: Acompanhe pessoas, trâmites, finanças e estrutura com uma visão clara da igreja.
      - generic [ref=f1e17]: AD Belém
    - generic [ref=f1e19]:
      - generic [ref=f1e20]:
        - generic [ref=f1e21]: Acesso
        - heading "Acessar a gestão da igreja" [level=1] [ref=f1e22]
        - paragraph [ref=f1e23]: Informe seu CPF para localizar sua conta. O acesso é confirmado no próprio aparelho — o CPF identifica seu cadastro, não é uma senha.
      - generic [ref=f1e24]:
        - generic [ref=f1e25]: CPF
        - textbox "CPF" [ref=f1e27]:
          - /placeholder: 000.000.000-00
        - generic [ref=f1e28]: Somente números; usado para localizar ou iniciar o cadastro.
        - button "Continuar" [disabled] [ref=f1e31]
      - paragraph [ref=f1e33]:
        - text: Primeira vez aqui?
        - link "Ative sua conta" [ref=f1e34] [cursor=pointer]:
          - /url: /primeiro-acesso
        - text: com o código recebido da secretaria.
      - group [ref=f1e35]:
        - generic "Acesso de demonstração do protótipo" [active] [ref=f1e36] [cursor=pointer]
        - generic [ref=f1e37]:
          - paragraph [ref=f1e38]: "Este protótipo é navegável sem autenticação real. Escolha um recorte para explorar diretamente, ou use um CPF de exemplo: secretaria local 456.789.012-49, dirigente 567.890.123-03, tesouraria 678.901.234-69."
          - generic [ref=f1e39]: Nível da igreja
          - generic [ref=f1e40] [cursor=pointer]:
            - combobox "Sede do Ministério" [ref=f1e41]
            - button "dropdown trigger" [ref=f1e42]
          - generic [ref=f1e45]: Perfil do usuário
          - generic [ref=f1e46] [cursor=pointer]:
            - combobox "Administração geral" [ref=f1e47]
            - button "dropdown trigger" [ref=f1e48]
          - paragraph [ref=f1e51]: "Leitura operacional ampla para demonstração, sem autoridade automática para atos pastorais ou financeiros. Abrangência: Ministério inteiro."
          - button "Entrar" [ref=f1e54] [cursor=pointer]
  - generic:
    - generic "Notificações"
  - button "Abrir contexto de demonstração" [ref=f1e56] [cursor=pointer]:
    - generic [ref=f1e58]: Contexto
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
  43 |   await page.getByRole('button', { name: 'Abrir menu do usuário' }).click();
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
> 89 |   await page.locator('#login-level').selectOption(level);
     |                                      ^ Error: locator.selectOption: Error: Element is not a <select> element
  90 |   await page.locator('#login-role').selectOption(role);
  91 |   await page.getByRole('button', { name: 'Entrar' }).click();
  92 | }
  93 | 
```