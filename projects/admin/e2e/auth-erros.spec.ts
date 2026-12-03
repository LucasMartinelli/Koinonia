import { expect, test } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('auth simulada, feedback e erros', () => {
  test('sair leva ao login e entrar restaura a sessão com o perfil escolhido', async ({ page }) => {
    await page.goto('/gestao/inicio');
    await expect(page.getByRole('heading', { name: /Início —/ })).toBeVisible();

    await page.getByRole('button', { name: 'Sair' }).click();
    await expect(page).toHaveURL(/\/entrar\?motivo=anon/);
    await expect(page.getByRole('heading', { name: 'Entrar na gestão fictícia' })).toBeVisible();
    await expect(page.getByText('Você saiu da sessão simulada')).toBeVisible();

    // sessão anônima não acessa o backoffice
    await page.goto('/gestao/pessoas');
    await expect(page).toHaveURL(/\/entrar/);

    await page.locator('#login-profile').selectOption('tesouraria-local');
    await expect(page.getByText(/Lançamentos e prestação de contas da congregação fictícia/i)).toBeVisible();
    await page.getByRole('button', { name: 'Entrar na simulação' }).click();
    await expect(page).toHaveURL(/\/gestao\/inicio/);
    await expect(page.getByRole('heading', { name: /Início — Tesouraria local/ })).toBeVisible();
  });

  test('sessão expirada simulada pela paleta exibe aviso específico no login', async ({ page }) => {
    await page.goto('/gestao/inicio');
    await page.getByRole('button', { name: /Buscar ou comandar/ }).click();
    await page.getByLabel('Buscar página, pessoa ou ação').fill('sessão');
    await page.getByRole('button', { name: /Simular sessão expirada/ }).click();

    await expect(page).toHaveURL(/\/entrar\?motivo=expirada/);
    await expect(page.getByRole('alert')).toContainText('Sessão expirada (simulação)');

    await page.getByRole('button', { name: 'Entrar na simulação' }).click();
    await expect(page).toHaveURL(/\/gestao\/inicio/);
  });

  test('rota inválida mostra estado de não encontrada dentro do shell', async ({ page }) => {
    await page.goto('/gestao/esta-rota-nao-existe');
    await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible();
    await expect(page.getByText(/diferente de “acesso não autorizado”/)).toBeVisible();
    await page.getByRole('link', { name: 'Voltar ao início' }).click();
    await expect(page).toHaveURL(/\/gestao\/inicio/);
  });

  test('mutação emite toast central e modo erro bloqueia escrita com feedback', async ({ page }) => {
    await loginAs(page, 'tesouraria-local');
    await page.goto('/gestao/tesouraria/lancamentos');
    await page.getByRole('button', { name: 'Novo lançamento' }).click();
    await page.locator('#tx-description').fill('Oferta toast E2E');
    await page.getByRole('button', { name: 'Simular lançamento' }).click();
    await expect(page.locator('.toast').first()).toBeVisible();
    await expect(page.locator('tbody tr', { hasText: 'Oferta toast E2E' })).toBeVisible();

    // modo erro: escrita bloqueada + toast de falha
    await page.locator('#simulacao-select').selectOption('erro');
    await page.getByRole('button', { name: 'Novo lançamento' }).click();
    await page.locator('#tx-description').fill('Nunca deve aparecer');
    await page.getByRole('button', { name: 'Simular lançamento' }).click();
    await expect(page.locator('.toast--error').first()).toBeVisible();

    await page.getByRole('button', { name: 'Tentar novamente' }).click();
    await expect(page.locator('tbody tr', { hasText: 'Nunca deve aparecer' })).toHaveCount(0);
  });

  test('avisos: criar com validação, detalhe com ciência por unidade e registro de ciência', async ({ page }) => {
    await page.goto('/gestao/avisos');
    await page.getByRole('button', { name: 'Novo aviso' }).click();
    await page.locator('#av-title').fill('Aviso E2E de assembleia');
    await page.locator('#av-aud').selectOption('Toda a instância');
    await page.getByRole('button', { name: 'Publicar aviso simulado' }).click();
    await expect(page.getByText(/publicado apenas em memória/).first()).toBeVisible();

    const row = page.locator('tbody tr', { hasText: 'Aviso E2E de assembleia' });
    await expect(row).toBeVisible();
    await row.getByRole('button', { name: 'Detalhe' }).click();
    await expect(page.getByText('Ciência por unidade (estimativa fictícia)')).toBeVisible();
    await expect(page.getByText(/destinatários estimados/)).toBeVisible();
    await page.keyboard.press('Escape');

    const antes = await row.locator('td').nth(6).textContent();
    await row.getByRole('button', { name: 'Registrar ciência' }).click();
    await expect(row.locator('td').nth(6)).not.toHaveText(antes ?? '');
  });
});
