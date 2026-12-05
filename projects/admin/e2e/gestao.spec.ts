import { expect, test } from '@playwright/test';
import { chooseLevel, chooseRole, loginAs, openMockDock, openUserMenu , openLoginDemo } from './helpers';

test.describe('backoffice mockado', () => {
  test('seletor de mocks é fixed, global e fora do fluxo de layout', async ({ page }) => {
    await page.goto('/entrar');
    const host = page.locator('app-mock-context-dock');
    const trigger = page.getByRole('button', { name: /Abrir contexto de demonstração/ });
    await expect(host).toHaveCSS('position', 'fixed');
    await expect(trigger).toBeVisible();

    await trigger.click();
    await expect(page.locator('#level-select')).toBeVisible();
    await expect(page.locator('#role-select')).toBeVisible();
    await expect(page.locator('#unit-select')).toHaveCount(0);
    await expect(page.locator('#profile-select')).toHaveCount(0);
    await expect(page.locator('.context-bar')).toHaveCount(0);

    await openLoginDemo(page);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).toHaveURL(/\/gestao\/inicio/);
    // clicar fora (no caso, entrar) fecha o painel, como popover padrão
    await expect(page.locator('#mock-context-panel')).toHaveCount(0);
    await trigger.click();
    await expect(page.locator('#level-select')).toBeVisible();

    await page.getByRole('link', { name: 'Pessoas', exact: true }).click();
    await expect(page).toHaveURL(/\/gestao\/pessoas/);
    await trigger.click();
    await expect(page.locator('#role-select')).toBeVisible();

    const content = page.locator('.content');
    const measure = () => content.evaluate(el => {
      const rect = el.getBoundingClientRect();
      return { x: rect.x, y: rect.y, width: rect.width, height: rect.height, scrollHeight: el.scrollHeight };
    });
    const expanded = await measure();
    await page.getByRole('button', { name: 'Fechar contexto de demonstração' }).click();
    await expect(page.locator('#mock-context-panel')).toHaveCount(0);
    const collapsed = await measure();
    expect(collapsed).toEqual(expanded);

    await trigger.click();
    await expect(page.locator('#mock-context-panel')).toBeVisible();
    expect(await measure()).toEqual(expanded);
  });

  test('adapta a navegação quando nível e perfil mockados mudam', async ({ page }) => {
    await page.goto('/gestao/inicio');
    await expect(page.getByText(/Administração geral · Sede do Ministério/).first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'Acessos' })).toBeVisible();

    await chooseLevel(page, 'Igreja');
    await chooseRole(page, 'Líder de grupo');

    await expect(page.getByText(/Líder de grupo · Igreja/).first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'Escalas', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Acessos' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Painel financeiro' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Pessoas', exact: true })).toHaveCount(0);
  });

  test('o mesmo perfil ajusta menus administrativos conforme o nível, mantendo Acessos', async ({ page }) => {
    await loginAs(page, 'secretaria-principal');
    await page.goto('/gestao/inicio');
    await expect(page.getByRole('link', { name: 'Unidades' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Acessos' })).toBeVisible();

    // SPEC-F02 §9: secretaria gerencia acessos em qualquer nível da delegação
    await chooseLevel(page, 'Sede Setorial');
    await expect(page.getByRole('link', { name: 'Unidades' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Acessos' })).toBeVisible();

    await chooseLevel(page, 'Igreja');
    await expect(page.getByRole('link', { name: 'Unidades' })).toHaveCount(0);
    // SPEC-F26: a emissão de relatórios do próprio escopo não depende de permissão superior
    await expect(page.getByRole('link', { name: 'Relatórios' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Acessos' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Pessoas', exact: true })).toBeVisible();
  });

  test('exibe estado de acesso não autorizado ao abrir URL fora do perfil', async ({ page }) => {
    await page.goto('/gestao/inicio');
    await chooseLevel(page, 'Igreja');
    await chooseRole(page, 'Líder de grupo');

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

  test('filtra registros pelo recorte do nível selecionado', async ({ page }) => {
    await page.goto('/gestao/pessoas');
    await expect(page.locator('tbody tr')).toHaveCount(35);
    await expect(page.getByText('Maria Fernanda Ribeiro').first()).toBeVisible();

    await chooseLevel(page, 'Igreja');

    await expect(page.locator('tbody tr')).toHaveCount(19);
    await expect(page.getByText('Maria Fernanda Ribeiro').first()).toBeVisible();
    await expect(page.getByText('Carlos Eduardo Rocha')).toHaveCount(0);

    await chooseLevel(page, 'Sede Setorial');
    await expect(page.locator('tbody tr')).toHaveCount(31);
    await expect(page.getByText('Rute Almeida Nogueira')).toBeVisible();
    await expect(page.getByText('Carlos Eduardo Rocha')).toHaveCount(0);
  });

  test('limita o recorte local e bloqueia ação sensível fora do perfil', async ({ page }) => {
    await loginAs(page, 'secretaria-local');
    await page.goto('/gestao/pessoas');
    await openMockDock(page);
    await expect(page.locator('#unit-select')).toHaveCount(0);
    await expect(page.locator('.topbar-unit')).toContainText('Igreja Esperança');
    await expect(page.locator('tbody tr')).toHaveCount(19);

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
    await expect(page.locator('tbody tr')).toHaveCount(35);

    await page.getByRole('button', { name: 'Nova pessoa' }).click();
    await page.getByLabel('Nome completo').fill('Pessoa E2E');
    await page.getByLabel('Telefone').fill('(11) 90000-9999');
    await page.getByRole('button', { name: 'Cadastrar pessoa' }).click();

    await expect(page.getByText('Pessoa E2E')).toBeVisible();
    await expect(page.locator('tbody tr')).toHaveCount(36);

    await openUserMenu(page);
    await page.getByRole('button', { name: /Restaurar dados iniciais/ }).click();
    await expect(page.getByText('Restaurar dados iniciais?')).toBeVisible();
    await page.getByRole('button', { name: 'Confirmar restauração' }).click();
    await expect(page.locator('tbody tr')).toHaveCount(35);
    await expect(page.getByText(/Dados restaurados para o estado inicial/).first()).toBeVisible();
  });
});
