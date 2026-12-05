import { expect, test } from '@playwright/test';
import { chooseLevel, chooseRole, chooseSimulation, closeMockDock, loginAs, openLoginDemo, openUserMenu } from './helpers';

test.describe('auth simulada, feedback e erros', () => {
  test('sair leva ao login e entrar restaura a sessão com o perfil escolhido', async ({ page }) => {
    await page.goto('/gestao/inicio');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await openUserMenu(page);
    await page.getByRole('button', { name: /Sair/ }).click();
    await expect(page).toHaveURL(/\/entrar\?motivo=anon/);
    await expect(page.getByRole('heading', { name: 'Acessar a gestão da igreja' })).toBeVisible();
    await expect(page.getByText('Você saiu da sua sessão')).toBeVisible();

    // sessão anônima não acessa o backoffice
    await page.goto('/gestao/pessoas');
    await expect(page).toHaveURL(/\/entrar/);

    await openLoginDemo(page);
    await page.locator('#login-level').selectOption('igreja');
    await page.locator('#login-role').selectOption('tesouraria');
    await expect(page.getByText(/Painel financeiro, lançamentos/i)).toBeVisible();
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).toHaveURL(/\/gestao\/inicio/);
    await expect(page.locator('.page-header').getByText(/Tesouraria · Igreja/)).toBeVisible();
  });

  test('seletor global sincroniza o perfil exibido no login antes de entrar', async ({ page }) => {
    await page.goto('/entrar');
    await chooseLevel(page, 'Igreja');
    await chooseRole(page, 'Tesouraria');
    await closeMockDock(page);
    await openLoginDemo(page);

    await expect(page.locator('#login-level')).toHaveValue('igreja');
    await expect(page.locator('#login-role')).toHaveValue('tesouraria');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).toHaveURL(/\/gestao\/inicio/);
    await expect(page.locator('.page-header').getByText(/Tesouraria · Igreja/)).toBeVisible();
  });

  test('sessão expirada exibe aviso específico no login', async ({ page }) => {
    await page.goto('/entrar?motivo=expirada');
    await expect(page.getByRole('alert')).toContainText('Sua sessão expirou');

    await openLoginDemo(page);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).toHaveURL(/\/gestao\/inicio/);
  });

  test('rota inválida mostra estado de não encontrada dentro do shell', async ({ page }) => {
    await page.goto('/gestao/esta-rota-nao-existe');
    await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible();
    await expect(page.getByText(/Verifique o endereço digitado/)).toBeVisible();
    await page.getByRole('link', { name: 'Voltar ao início' }).click();
    await expect(page).toHaveURL(/\/gestao\/inicio/);
  });

  test('mutação emite toast central e modo erro bloqueia escrita com feedback', async ({ page }) => {
    await loginAs(page, 'tesouraria-local');
    await page.goto('/gestao/tesouraria/lancamentos');
    await page.getByRole('button', { name: 'Novo lançamento' }).click();
    await page.locator('#tx-description').fill('Oferta toast E2E');
    await page.getByRole('button', { name: 'Criar lançamento' }).click();
    const successToast = page.locator('.toast').first();
    await expect(successToast).toBeVisible();
    await expect(successToast).toContainText('Concluído');
    await expect(successToast).toContainText(/Lançamento L-.*criado/);
    await expect(page.locator('tbody tr', { hasText: 'Oferta toast E2E' })).toBeVisible();

    // modo erro: escrita bloqueada + toast de falha
    await chooseSimulation(page, 'erro');
    await closeMockDock(page);
    await page.getByRole('button', { name: 'Novo lançamento' }).click();
    await page.locator('#tx-description').fill('Nunca deve aparecer');
    await page.getByRole('button', { name: 'Criar lançamento' }).click();
    const errorToast = page.locator('.toast--error').first();
    await expect(errorToast).toBeVisible();
    await expect(errorToast).toContainText('Erro');
    await expect(errorToast).toContainText('Não foi possível concluir a ação');

    await page.getByRole('button', { name: 'Tentar novamente' }).click();
    await expect(page.locator('tbody tr', { hasText: 'Nunca deve aparecer' })).toHaveCount(0);
  });


  test('banner offline aparece e some conforme o estado da conexão', async ({ page }) => {
    await page.goto('/gestao/inicio');
    await expect(page.getByText('Sem conexão com a internet.')).toHaveCount(0);

    await page.context().setOffline(true);
    await expect(page.getByText('Sem conexão com a internet.')).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'Algumas ações podem falhar' })).toBeVisible();

    await page.context().setOffline(false);
    await expect(page.getByText('Sem conexão com a internet.')).toHaveCount(0);
  });

  test('avisos: criar com validação, detalhe com ciência por unidade e registro de ciência', async ({ page }) => {
    await page.goto('/gestao/avisos');
    await page.getByRole('button', { name: 'Novo aviso' }).click();
    await page.locator('#av-title').fill('Aviso E2E de assembleia');
    await page.locator('#av-aud').selectOption('Toda a igreja');
    await page.getByRole('button', { name: 'Publicar aviso' }).click();
    await expect(page.getByText(/Aviso A-.* publicado/).first()).toBeVisible();

    const row = page.locator('tbody tr', { hasText: 'Aviso E2E de assembleia' });
    await expect(row).toBeVisible();
    await row.getByRole('button', { name: 'Detalhe' }).click();
    await expect(page.getByText('Ciência por unidade')).toBeVisible();
    await expect(page.getByText(/destinatários estimados/)).toBeVisible();
    await page.keyboard.press('Escape');

    const antes = await row.locator('td').nth(6).textContent();
    await row.getByRole('button', { name: 'Registrar ciência' }).click();
    await expect(row.locator('td').nth(6)).not.toHaveText(antes ?? '');
  });
});
