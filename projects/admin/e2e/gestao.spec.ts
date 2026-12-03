import { expect, test } from '@playwright/test';
import { chooseSelect, loginAs } from './helpers';

test.describe('backoffice mockado', () => {
  test('adapta a navegação quando o perfil mockado muda', async ({ page }) => {
    await page.goto('/gestao/inicio');
    await expect(page.getByRole('heading', { name: /Administração da instância/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Acessos' })).toBeVisible();

    await chooseSelect(page, 'profile-select', 'Líder de ministério / equipe');

    await expect(page.getByRole('heading', { name: /Líder de ministério \/ equipe/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Escalas', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Acessos' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Painel financeiro' })).toHaveCount(0);
  });

  test('exibe estado de acesso não autorizado ao abrir URL fora do perfil', async ({ page }) => {
    await page.goto('/gestao/inicio');
    await chooseSelect(page, 'profile-select', 'Líder de ministério / equipe');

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
    await expect(page.locator('tbody tr')).toHaveCount(11);
    await expect(page.getByText('Maria Exemplo da Silva').first()).toBeVisible();

    await chooseSelect(page, 'unit-select', 'Nova Aliança');

    await expect(page.locator('tbody tr')).toHaveCount(1);
    await expect(page.getByText('Carlos Exemplo Rocha')).toBeVisible();
    await expect(page.getByText('Maria Exemplo da Silva')).toHaveCount(0);
  });

  test('limita unidades permitidas e bloqueia ação sensível fora do perfil', async ({ page }) => {
    await loginAs(page, 'secretaria-local');
    await page.goto('/gestao/pessoas');
    await expect(page.locator('#unit-select')).toContainText('Cong. Esperança');
    await expect(page.locator('tbody tr')).toHaveCount(3);

    await page.locator('#unit-select').click();
    await expect(page.locator('.p-select-option')).toHaveCount(1);
    await page.keyboard.press('Escape');

    await loginAs(page, 'admin-instancia');
    await page.goto('/gestao/solicitacoes');
    await expect(page.getByRole('button', { name: /Aprovar/ }).first()).toBeDisabled();
  });

  test('cadastra pessoa em memória e redefine as fixtures', async ({ page }) => {
    await page.goto('/gestao/pessoas');
    await expect(page.locator('tbody tr')).toHaveCount(11);

    await page.getByRole('button', { name: 'Nova pessoa' }).click();
    await page.getByLabel('Nome fictício').fill('Pessoa E2E Mock');
    await page.getByLabel('Telefone fictício').fill('(11) 90000-9999');
    await page.getByRole('button', { name: 'Simular cadastro' }).click();

    await expect(page.getByText('Pessoa E2E Mock')).toBeVisible();
    await expect(page.locator('tbody tr')).toHaveCount(12);

    await page.getByRole('button', { name: 'Redefinir' }).click();
    await expect(page.getByText('Redefinir dados fictícios?')).toBeVisible();
    await page.getByRole('button', { name: 'Confirmar redefinição' }).click();
    await expect(page.locator('tbody tr')).toHaveCount(11);
    await expect(page.getByText(/fixtures iniciais/).first()).toBeVisible();
  });
});
