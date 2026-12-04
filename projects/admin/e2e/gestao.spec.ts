import { expect, test } from '@playwright/test';
import { chooseSelect, loginAs, openMockDock, openUserMenu } from './helpers';

test.describe('backoffice mockado', () => {
  test('seletor de mocks é fixed, global e fora do fluxo de layout', async ({ page }) => {
    await page.goto('/entrar');
    const host = page.locator('app-mock-context-dock');
    const trigger = page.getByRole('button', { name: /Abrir perfil e unidade/ });
    await expect(host).toHaveCSS('position', 'fixed');
    await expect(trigger).toBeVisible();

    await trigger.click();
    await expect(page.locator('#profile-select')).toBeVisible();
    await expect(page.locator('.context-bar')).toHaveCount(0);

    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).toHaveURL(/\/gestao\/inicio/);
    // clicar fora (no caso, entrar) fecha o painel, como popover padrão
    await expect(page.locator('#mock-context-panel')).toHaveCount(0);
    await trigger.click();
    await expect(page.locator('#profile-select')).toBeVisible();

    await page.getByRole('link', { name: 'Pessoas', exact: true }).click();
    await expect(page).toHaveURL(/\/gestao\/pessoas/);
    await trigger.click();
    await expect(page.locator('#profile-select')).toBeVisible();

    const content = page.locator('.content');
    const measure = () => content.evaluate(el => {
      const rect = el.getBoundingClientRect();
      return { x: rect.x, y: rect.y, width: rect.width, height: rect.height, scrollHeight: el.scrollHeight };
    });
    const expanded = await measure();
    await page.getByRole('button', { name: 'Fechar perfil e unidade' }).click();
    await expect(page.locator('#mock-context-panel')).toHaveCount(0);
    const collapsed = await measure();
    expect(collapsed).toEqual(expanded);

    await trigger.click();
    await expect(page.locator('#mock-context-panel')).toBeVisible();
    expect(await measure()).toEqual(expanded);
  });

  test('adapta a navegação quando o perfil mockado muda', async ({ page }) => {
    await page.goto('/gestao/inicio');
    await expect(page.getByRole('heading', { name: /Administração geral/ })).toBeVisible();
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
    await expect(page.getByText(/não tem permissão para acessar esta área/)).toBeVisible();
  });

  test('confirma escala apenas em memória', async ({ page }) => {
    await page.goto('/gestao/escalas');
    const action = page.locator('button:not([disabled])', { hasText: 'Confirmar' }).first();
    await action.click();
    await expect(page.getByText(/Escala ES-\d+ confirmada/).first()).toBeVisible();
  });

  test('filtra registros pelo recorte da unidade selecionada', async ({ page }) => {
    await page.goto('/gestao/pessoas');
    await expect(page.locator('tbody tr')).toHaveCount(11);
    await expect(page.getByText('Maria Fernanda Ribeiro').first()).toBeVisible();

    await chooseSelect(page, 'unit-select', 'Nova Aliança');

    await expect(page.locator('tbody tr')).toHaveCount(1);
    await expect(page.getByText('Carlos Eduardo Rocha')).toBeVisible();
    await expect(page.getByText('Maria Fernanda Ribeiro')).toHaveCount(0);
  });

  test('limita unidades permitidas e bloqueia ação sensível fora do perfil', async ({ page }) => {
    await loginAs(page, 'secretaria-local');
    await page.goto('/gestao/pessoas');
    await openMockDock(page);
    await expect(page.locator('#unit-select')).toContainText('Igreja Esperança');
    await expect(page.locator('tbody tr')).toHaveCount(3);

    await page.locator('#unit-select').click();
    await expect(page.locator('.p-select-option')).toHaveCount(1);
    await page.keyboard.press('Escape');

    await loginAs(page, 'admin-instancia');
    await page.goto('/gestao/solicitacoes');
    await expect(page.getByRole('button', { name: /Aprovar/ }).first()).toBeDisabled();
  });

  test('drawer mobile fica acima do backdrop e fecha ao navegar', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/gestao/inicio');

    const toggle = page.getByRole('button', { name: 'Alternar navegação' });
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.sidebar')).toHaveCSS('visibility', 'visible');

    await page.getByRole('link', { name: 'Pessoas', exact: true }).click();
    await expect(page).toHaveURL(/\/gestao\/pessoas/);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.sidebar')).toHaveCSS('visibility', 'hidden');

    await toggle.click();
    await page.getByRole('button', { name: 'Fechar menu' }).click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  test('cadastra pessoa em memória e redefine as fixtures', async ({ page }) => {
    await page.goto('/gestao/pessoas');
    await expect(page.locator('tbody tr')).toHaveCount(11);

    await page.getByRole('button', { name: 'Nova pessoa' }).click();
    await page.getByLabel('Nome completo').fill('Pessoa E2E');
    await page.getByLabel('Telefone').fill('(11) 90000-9999');
    await page.getByRole('button', { name: 'Cadastrar pessoa' }).click();

    await expect(page.getByText('Pessoa E2E')).toBeVisible();
    await expect(page.locator('tbody tr')).toHaveCount(12);

    await openUserMenu(page);
    await page.getByRole('button', { name: /Restaurar dados iniciais/ }).click();
    await expect(page.getByText('Restaurar dados iniciais?')).toBeVisible();
    await page.getByRole('button', { name: 'Confirmar restauração' }).click();
    await expect(page.locator('tbody tr')).toHaveCount(11);
    await expect(page.getByText(/Dados restaurados para o estado inicial/).first()).toBeVisible();
  });
});
