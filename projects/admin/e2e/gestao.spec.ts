import { expect, test, type Page } from '@playwright/test';

async function chooseSelect(page: Page, inputId: string, option: string): Promise<void> {
  await page.locator(`#${inputId}`).click();
  await page.locator('.p-select-option').filter({ hasText: option }).first().click();
}

test.describe('backoffice mockado', () => {
  test('adapta a navegação quando o perfil mockado muda', async ({ page }) => {
    await page.goto('/gestao/inicio');
    await expect(page.getByRole('heading', { name: /Administração da instância/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Acessos' })).toBeVisible();

    await chooseSelect(page, 'profile-select', 'Líder/professor local');

    await expect(page.getByRole('heading', { name: /Líder\/professor local/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Escalas', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Acessos' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Painel financeiro' })).toHaveCount(0);
  });

  test('exibe estado de acesso não autorizado ao abrir URL fora do perfil', async ({ page }) => {
    await page.goto('/gestao/inicio');
    await chooseSelect(page, 'profile-select', 'Líder/professor local');

    await page.evaluate(() => {
      history.pushState({}, '', '/gestao/pessoas');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });

    await expect(page).toHaveURL(/\/gestao\/sem-acesso/);
    await expect(page.getByRole('heading', { name: /Acesso não autorizado/ })).toBeVisible();
    await expect(page.getByText(/não é uma proteção de segurança real/)).toBeVisible();
  });

  test('confirma escala apenas em memória', async ({ page }) => {
    await page.goto('/gestao/escalas');
    const action = page.locator('button:not([disabled])', { hasText: 'Confirmar' }).first();
    await action.click();
    await expect(page.getByText(/confirmada em memória/).first()).toBeVisible();
  });

  test('filtra registros pelo recorte da unidade selecionada', async ({ page }) => {
    await page.goto('/gestao/pessoas');
    await expect(page.locator('tbody tr')).toHaveCount(10);
    await expect(page.getByText('Maria Exemplo da Silva')).toBeVisible();

    await chooseSelect(page, 'unit-select', 'Congregação Nova Aliança');

    await expect(page.locator('tbody tr')).toHaveCount(1);
    await expect(page.getByText('Carlos Exemplo Rocha')).toBeVisible();
    await expect(page.getByText('Maria Exemplo da Silva')).toHaveCount(0);
  });
  test('cadastra pessoa em memória e redefine as fixtures', async ({ page }) => {
    await page.goto('/gestao/pessoas');
    await expect(page.locator('tbody tr')).toHaveCount(10);

    await page.getByRole('button', { name: 'Nova pessoa' }).click();
    await page.getByLabel('Nome fictício').fill('Pessoa E2E Mock');
    await page.getByLabel('Telefone fictício').fill('(11) 90000-9999');
    await page.getByRole('button', { name: 'Simular cadastro' }).click();

    await expect(page.getByText('Pessoa E2E Mock')).toBeVisible();
    await expect(page.locator('tbody tr')).toHaveCount(11);

    await page.getByRole('button', { name: 'Redefinir' }).click();
    await expect(page.locator('tbody tr')).toHaveCount(10);
    await expect(page.getByText(/fixtures iniciais/).first()).toBeVisible();
  });
});
