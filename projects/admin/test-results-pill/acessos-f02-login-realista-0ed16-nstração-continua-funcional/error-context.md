# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: acessos-f02.spec.ts >> login realista (mock) >> atalho de demonstração continua funcional
- Location: e2e/acessos-f02.spec.ts:63:3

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
- generic [ref=e2]:
  - generic [ref=e6]:
    - complementary [ref=e7]:
      - generic [ref=e8]:
        - img "Brasão da AD Belém" [ref=e9]
        - generic [ref=e10]:
          - strong [ref=e11]: AD Belém
          - generic [ref=e12]: sistema de gestão
      - generic [ref=e13]:
        - generic [ref=e14]: Gestão da igreja
        - strong [ref=e15]: Secretaria, agenda, escalas e tesouraria em um só lugar.
        - paragraph [ref=e16]: Acompanhe pessoas, trâmites, finanças e estrutura com uma visão clara da igreja.
      - generic [ref=e17]: AD Belém
    - generic [ref=e19]:
      - generic [ref=e20]:
        - generic [ref=e21]: Acesso
        - heading "Acessar a gestão da igreja" [level=1] [ref=e22]
        - paragraph [ref=e23]: Informe seu CPF para localizar sua conta. O acesso é confirmado no próprio aparelho — o CPF identifica seu cadastro, não é uma senha.
      - generic [ref=e24]:
        - generic [ref=e25]: CPF
        - textbox "CPF" [ref=e27]:
          - /placeholder: 000.000.000-00
        - generic [ref=e28]: Somente números; usado para localizar ou iniciar o cadastro.
        - button "Continuar" [disabled] [ref=e31]
      - paragraph [ref=e33]:
        - text: Primeira vez aqui?
        - link "Ative sua conta" [ref=e34] [cursor=pointer]:
          - /url: /primeiro-acesso
        - text: com o código recebido da secretaria.
      - group [ref=e35]:
        - generic "Acesso de demonstração do protótipo" [active] [ref=e36] [cursor=pointer]
        - generic [ref=e37]:
          - paragraph [ref=e38]: "Este protótipo é navegável sem autenticação real. Escolha um recorte para explorar diretamente, ou use um CPF de exemplo: secretaria local 456.789.012-49, dirigente 567.890.123-03, tesouraria 678.901.234-69."
          - generic [ref=e39]: Nível da igreja
          - generic [ref=e40] [cursor=pointer]:
            - combobox "Sede do Ministério" [ref=e41]
            - button "dropdown trigger" [ref=e42]
          - generic [ref=e45]: Perfil do usuário
          - generic [ref=e46] [cursor=pointer]:
            - combobox "Administração geral" [ref=e47]
            - button "dropdown trigger" [ref=e48]
          - paragraph [ref=e51]: "Leitura operacional ampla para demonstração, sem autoridade automática para atos pastorais ou financeiros. Abrangência: Ministério inteiro."
          - button "Entrar" [ref=e54] [cursor=pointer]
  - generic:
    - generic "Notificações"
  - button "Abrir contexto de demonstração" [ref=e56] [cursor=pointer]:
    - generic [ref=e58]: Contexto
```

# Test source

```ts
  1   | import { expect, test } from '@playwright/test';
  2   | import { loginAs, openLoginDemo } from './helpers';
  3   | 
  4   | /**
  5   |  * Jornadas da SPEC-F02 — papéis e acessos.
  6   |  * Sementes (mock-identity.service.ts):
  7   |  *  CT-0001 Cícero 123.456.789-09 — admin, ativa, MFA configurado
  8   |  *  CT-0006 João Pedro 678.901.234-69 — tesouraria, ativa, MFA pendente
  9   |  *  CT-0007 Tiago Henrique Ferreira 789.012.345-05 + 417-082 — pendente, não privilegiada (cong-betel)
  10  |  *  CT-0008 Solange Aparecida Diniz 890.123.456-42 + 628-394 — pendente, privilegiada (cong-betel)
  11  |  *  CT-0010 Luiza Fernandes Costa 012.345.678-90 + 910-345 — pendente, código expirado
  12  |  *  P-0001 Maria Fernanda Ribeiro 111.444.777-35 — com CPF, sem conta (cong-vila-constancia)
  13  |  */
  14  | 
  15  | async function stepupConfirmar(page: import('@playwright/test').Page): Promise<void> {
  16  |   await page.getByRole('checkbox', { name: /Confirmo minha identidade/ }).check();
  17  |   await page.getByRole('button', { name: 'Confirmar e executar' }).click();
  18  | }
  19  | 
  20  | // Navega para /primeiro-acesso sem recarregar a página (via router Angular),
  21  | // preservando as mutações em memória do mock — sair + link de primeiro acesso.
  22  | async function irParaPrimeiroAcessoSemReload(page: import('@playwright/test').Page): Promise<void> {
  23  |   await page.getByRole('button', { name: 'Abrir menu do usuário' }).click();
  24  |   await page.getByRole('button', { name: 'Sair', exact: true }).click();
  25  |   await expect(page).toHaveURL(/\/entrar/);
  26  |   await page.getByRole('link', { name: 'Ative sua conta' }).click();
  27  |   await expect(page).toHaveURL(/\/primeiro-acesso/);
  28  | }
  29  | 
  30  | test.describe('login realista (mock)', () => {
  31  |   test('CPF de conta ativa desbloqueia no aparelho e entra na gestão', async ({ page }) => {
  32  |     await page.goto('/entrar');
  33  |     await page.locator('#login-cpf').fill('123.456.789-09');
  34  |     await page.getByRole('button', { name: 'Continuar' }).click();
  35  |     await expect(page.getByText('confirme que é você')).toBeVisible();
  36  |     await page.getByRole('button', { name: 'Usar desbloqueio do aparelho' }).click();
  37  |     await expect(page).toHaveURL(/\/gestao\/inicio/);
  38  |   });
  39  | 
  40  |   test('CPF sem conta recebe erro neutro que não confirma nem nega cadastro', async ({ page }) => {
  41  |     await page.goto('/entrar');
  42  |     await page.locator('#login-cpf').fill('529.982.247-25'); // CPF válido, sem conta
  43  |     await page.getByRole('button', { name: 'Continuar' }).click();
  44  |     await expect(page.getByRole('alert')).toContainText('CPF não reconhecido ou acesso não liberado');
  45  |     await expect(page).toHaveURL(/\/entrar/);
  46  |   });
  47  | 
  48  |   test('CPF inválido é rejeitado antes de qualquer consulta', async ({ page }) => {
  49  |     await page.goto('/entrar');
  50  |     await page.locator('#login-cpf').fill('111.111.111-11');
  51  |     await page.getByRole('button', { name: 'Continuar' }).click();
  52  |     await expect(page.getByRole('alert')).toContainText('não é válido');
  53  |   });
  54  | 
  55  |   test('conta pendente de ativação é orientada ao primeiro acesso', async ({ page }) => {
  56  |     await page.goto('/entrar');
  57  |     await page.locator('#login-cpf').fill('789.012.345-05');
  58  |     await page.getByRole('button', { name: 'Continuar' }).click();
  59  |     await expect(page.locator('.login-alert')).toContainText('ainda não foi ativada');
  60  |     await expect(page.getByRole('link', { name: 'primeiro acesso' })).toBeVisible();
  61  |   });
  62  | 
  63  |   test('atalho de demonstração continua funcional', async ({ page }) => {
  64  |     await page.goto('/entrar');
  65  |     await openLoginDemo(page);
> 66  |     await page.locator('#login-level').selectOption('igreja');
      |                                        ^ Error: locator.selectOption: Error: Element is not a <select> element
  67  |     await page.locator('#login-role').selectOption('lider');
  68  |     await page.getByRole('button', { name: 'Entrar' }).click();
  69  |     await expect(page).toHaveURL(/\/gestao\/inicio/);
  70  |   });
  71  | });
  72  | 
  73  | test.describe('primeiro acesso (ativação)', () => {
  74  |   test('ativação de conta privilegiada passa pela verificação adicional e abre o onboarding', async ({ page }) => {
  75  |     await page.goto('/primeiro-acesso');
  76  |     await page.locator('#ativacao-cpf').fill('890.123.456-42'); // Solange — privilegiada
  77  |     await page.locator('#ativacao-codigo').fill('628-394');
  78  |     await page.getByRole('button', { name: 'Validar e continuar' }).click();
  79  | 
  80  |     // confirmação de identidade com dados parciais/mascarados
  81  |     const confirmacao = page.locator('.unlock-card');
  82  |     await expect(confirmacao).toContainText('É você?');
  83  |     await expect(confirmacao).toContainText('Solange D.');
  84  |     await expect(confirmacao).toContainText('•••');
  85  |     await expect(confirmacao).not.toContainText('890.123.456-42');
  86  |     await page.getByRole('button', { name: 'Sim, sou eu' }).click();
  87  | 
  88  |     await page.getByRole('button', { name: 'Ativar com o desbloqueio do aparelho' }).click();
  89  | 
  90  |     // conta privilegiada: passo de verificação adicional antes das capacidades ampliadas
  91  |     await expect(page.getByText('Verificação adicional obrigatória')).toBeVisible();
  92  |     await page.getByRole('button', { name: 'Configurar verificação adicional' }).click();
  93  | 
  94  |     await expect(page.getByText('Conta ativada')).toBeVisible();
  95  |     await page.getByRole('button', { name: 'Entrar na gestão da igreja' }).click();
  96  |     await expect(page).toHaveURL(/\/gestao\/bem-vindo/);
  97  |     await expect(page.getByRole('heading', { name: /Bem-vindo/ })).toBeVisible();
  98  |   });
  99  | 
  100 |   test('ativação de conta não privilegiada conclui sem passo de verificação adicional', async ({ page }) => {
  101 |     await page.goto('/primeiro-acesso');
  102 |     await page.locator('#ativacao-cpf').fill('789.012.345-05'); // Tiago — não privilegiada
  103 |     await page.locator('#ativacao-codigo').fill('417-082');
  104 |     await page.getByRole('button', { name: 'Validar e continuar' }).click();
  105 |     await page.getByRole('button', { name: 'Sim, sou eu' }).click();
  106 |     await page.getByRole('button', { name: 'Ativar com o desbloqueio do aparelho' }).click();
  107 |     await expect(page.getByText('Conta ativada')).toBeVisible();
  108 |     await expect(page.getByText('Verificação adicional obrigatória')).toHaveCount(0);
  109 |   });
  110 | 
  111 |   test('erro de par CPF+código é neutro e nunca aponta qual campo falhou', async ({ page }) => {
  112 |     await page.goto('/primeiro-acesso');
  113 |     await page.locator('#ativacao-cpf').fill('789.012.345-05');
  114 |     await page.locator('#ativacao-codigo').fill('000-000');
  115 |     await page.getByRole('button', { name: 'Validar e continuar' }).click();
  116 |     await expect(page.getByRole('alert')).toContainText('CPF ou código não reconhecidos');
  117 |     await expect(page.getByRole('alert')).toContainText('não é possível informar qual deles está errado');
  118 |   });
  119 | 
  120 |   test('código expirado orienta a procurar a secretaria', async ({ page }) => {
  121 |     await page.goto('/primeiro-acesso');
  122 |     await page.locator('#ativacao-cpf').fill('012.345.678-90'); // Luiza — código expirado
  123 |     await page.locator('#ativacao-codigo').fill('910-345');
  124 |     await page.getByRole('button', { name: 'Validar e continuar' }).click();
  125 |     await expect(page.locator('.login-alert')).toContainText('não está mais válido');
  126 |     await expect(page.locator('.login-alert')).toContainText('secretaria');
  127 |   });
  128 | 
  129 |   test('conta já ativada orienta o login normal', async ({ page }) => {
  130 |     await page.goto('/primeiro-acesso');
  131 |     await page.locator('#ativacao-cpf').fill('123.456.789-09'); // Cícero — ativa
  132 |     await page.locator('#ativacao-codigo').fill('417-082');
  133 |     await page.getByRole('button', { name: 'Validar e continuar' }).click();
  134 |     await expect(page.locator('.login-alert')).toContainText('já foi ativada');
  135 |   });
  136 | 
  137 |   test('cinco tentativas erradas bloqueiam o código', async ({ page }) => {
  138 |     await page.goto('/primeiro-acesso');
  139 |     for (let tentativa = 0; tentativa < 5; tentativa++) {
  140 |       await page.locator('#ativacao-cpf').fill('789.012.345-05');
  141 |       await page.locator('#ativacao-codigo').fill('000-000');
  142 |       await page.getByRole('button', { name: 'Validar e continuar' }).click();
  143 |     }
  144 |     await expect(page.getByRole('alert')).toContainText('bloqueado após repetidas tentativas');
  145 |   });
  146 | });
  147 | 
  148 | test.describe('pré-habilitação (operador)', () => {
  149 |   test.beforeEach(async ({ page }) => {
  150 |     await loginAs(page, 'secretaria-setorial');
  151 |   });
  152 | 
  153 |   test('wizard emite código uma única vez para pessoa nova e ele ativa de fato', async ({ page }) => {
  154 |     await page.goto('/gestao/pessoas');
  155 |     await page.getByRole('link', { name: 'Pré-habilitar acesso' }).click();
  156 |     await expect(page).toHaveURL(/\/gestao\/pessoas\/pre-habilitar/);
  157 | 
  158 |     // passo 1: unidade + CPF novo
  159 |     await page.locator('#pre-unit').selectOption('cong-vila-constancia');
  160 |     await page.locator('#pre-cpf').fill('529.982.247-25'); // válido, não cadastrado
  161 |     await page.getByRole('button', { name: 'Consultar CPF' }).click();
  162 | 
  163 |     // passo 2: dados mínimos
  164 |     await expect(page.getByRole('heading', { name: 'Novo cadastro' })).toBeVisible();
  165 |     await page.locator('#pre-nome').fill('Testemunha E2E Fictícia');
  166 |     await page.getByRole('button', { name: 'Continuar' }).click();
```