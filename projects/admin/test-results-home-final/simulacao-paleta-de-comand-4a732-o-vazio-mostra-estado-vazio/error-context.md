# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: simulacao.spec.ts >> paleta de comando e simulação de estados >> modo erro mostra banner com retry e esvazia coleções; modo vazio mostra estado vazio
- Location: e2e/simulacao.spec.ts:26:3

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('tbody tr')
Expected pattern: /Nenhuma pessoa|estado vazio|nenhum resultado/i
Received string:  "Não foi possível carregar a listagem.Use a ação de tentar novamente no aviso exibido no topo da área de trabalho."
Timeout: 5000ms

Call log:
  - Expect "toContainText" locator('tbody tr') with timeout 5000ms
  - waiting for locator('tbody tr')
    14 × locator resolved to <tr _ngcontent-ng-c4062198952="">…</tr>
       - unexpected value "Não foi possível carregar a listagem.Use a ação de tentar novamente no aviso exibido no topo da área de trabalho."

```

```yaml
- row:
  - cell:
    - status:
      - strong: Não foi possível carregar a listagem.
      - paragraph: Use a ação de tentar novamente no aviso exibido no topo da área de trabalho.
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test';
  2  | import { chooseSimulation, loginAs } from './helpers';
  3  | 
  4  | test.describe('paleta de comando e simulação de estados', () => {
  5  |   test('paleta abre com botão, filtra pessoas e navega para páginas', async ({ page }) => {
  6  |     await page.goto('/gestao/inicio');
  7  |     await page.getByRole('button', { name: /Buscar/ }).click();
  8  |     await expect(page.getByRole('dialog', { name: 'Buscar' })).toBeVisible();
  9  | 
  10 |     await page.getByLabel('Buscar página, pessoa ou ação').fill('maria');
  11 |     await expect(page.getByRole('button', { name: /Maria Fernanda Ribeiro/ }).first()).toBeVisible();
  12 |     await page.getByRole('button', { name: /Maria Fernanda Ribeiro/ }).first().click();
  13 |     await expect(page).toHaveURL(/\/gestao\/pessoas/);
  14 |     await expect(page.getByRole('dialog', { name: 'Ficha da pessoa' })).toBeVisible();
  15 |     await expect(page.getByRole('dialog', { name: 'Ficha da pessoa' }).getByText('P-0001')).toBeVisible();
  16 |     await page.keyboard.press('Escape');
  17 |     await expect(page.getByRole('dialog', { name: 'Ficha da pessoa' })).toHaveCount(0);
  18 | 
  19 |     await page.getByRole('button', { name: /Buscar/ }).click();
  20 |     await page.getByLabel('Buscar página, pessoa ou ação').fill('tesouraria');
  21 |     await expect(page.getByRole('button', { name: /Painel financeiro|Lançamentos/ }).first()).toBeVisible();
  22 |     await page.keyboard.press('Escape');
  23 |     await expect(page.getByRole('dialog')).toHaveCount(0);
  24 |   });
  25 | 
  26 |   test('modo erro mostra banner com retry e esvazia coleções; modo vazio mostra estado vazio', async ({ page }) => {
  27 |     await page.goto('/gestao/pessoas');
  28 |     await expect(page.locator('tbody tr')).toHaveCount(35);
  29 | 
  30 |     await chooseSimulation(page, 'erro');
  31 |     await expect(page.getByRole('alert')).toContainText('Não foi possível carregar os dados.');
  32 |     await expect(page.locator('tbody tr')).toHaveCount(1);
> 33 |     await expect(page.locator('tbody tr')).toContainText(/Nenhuma pessoa|estado vazio|nenhum resultado/i);
     |                                            ^ Error: expect(locator).toContainText(expected) failed
  34 | 
  35 |     await page.getByRole('button', { name: 'Tentar novamente' }).click();
  36 |     await expect(page.locator('tbody tr')).toHaveCount(35);
  37 | 
  38 |     await chooseSimulation(page, 'vazio');
  39 |     await expect(page.locator('tbody tr')).toHaveCount(1);
  40 |     await expect(page.getByText(/Nenhuma pessoa|estado vazio/i).first()).toBeVisible();
  41 |     await chooseSimulation(page, 'normal');
  42 |   });
  43 | 
  44 |   test('modo lento exibe skeleton durante a latência fictícia', async ({ page }) => {
  45 |     await page.goto('/gestao/inicio');
  46 |     await chooseSimulation(page, 'lento');
  47 |     await expect(page.getByLabel('Carregando dados')).toBeVisible();
  48 |     await expect(page.getByText('Carregando dados…')).toBeVisible();
  49 |     await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 5000 });
  50 |   });
  51 | 
  52 |   test('edição de lançamento altera descrição e valor em memória', async ({ page }) => {
  53 |     await loginAs(page, 'tesouraria-local');
  54 |     await page.goto('/gestao/tesouraria/lancamentos');
  55 |     const row = page.locator('tbody tr', { hasText: 'L-501' });
  56 |     await row.getByRole('button', { name: 'Editar' }).click();
  57 |     await expect(page.getByText(/Edição de L-501/)).toBeVisible();
  58 | 
  59 |     await page.locator('#tx-description').fill('Contribuição editada E2E');
  60 |     await page.locator('#tx-value').fill('2500');
  61 |     await page.getByRole('button', { name: 'Salvar alterações' }).click();
  62 |     await expect(page.getByText(/Lançamento L-501 atualizado/).first()).toBeVisible();
  63 |     await expect(page.locator('tbody tr', { hasText: 'Contribuição editada E2E' })).toBeVisible();
  64 |   });
  65 | 
  66 |   test('home mostra pendências operacionais e agenda da semana', async ({ page }) => {
  67 |     await page.goto('/gestao/inicio');
  68 |     await expect(page.getByRole('heading', { name: 'Pendências' })).toBeVisible();
  69 |     await expect(page.getByRole('heading', { name: 'Agenda' })).toBeVisible();
  70 |     await expect(page.locator('.pendency-list').getByText(/Solicitações aguardando atendimento/)).toBeVisible();
  71 |     await expect(page.getByText(/Culto de celebração/).first()).toBeVisible();
  72 |   });
  73 | 
  74 |   test('atalhos da home abrem fluxos e filtros operacionais correspondentes', async ({ page }) => {
  75 |     await loginAs(page, 'secretaria-local');
  76 |     await page.goto('/gestao/inicio');
  77 | 
  78 |     await page.getByRole('link', { name: /Cadastrar pessoa/ }).click();
  79 |     await expect(page).toHaveURL(/\/gestao\/pessoas\?acao=nova/);
  80 |     await expect(page.getByRole('dialog', { name: /Nova pessoa|Cadastrar pessoa/ })).toBeVisible();
  81 |     await page.keyboard.press('Escape');
  82 | 
  83 |     await page.goto('/gestao/inicio');
  84 |     await page.locator('.pendency-item').first().click();
  85 |     await expect(page).toHaveURL(/\/gestao\/solicitacoes\?status=pendente/);
  86 |     await expect(page.locator('.filter-trigger--active', { hasText: 'Situação' })).toBeVisible();
  87 |   });
  88 | });
  89 | 
```