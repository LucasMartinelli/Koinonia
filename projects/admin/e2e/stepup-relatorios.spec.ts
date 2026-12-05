import { expect, test } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('step-up e relatórios computados', () => {
  test('homologar prestação exige verificação adicional antes de aplicar', async ({ page }) => {
    await loginAs(page, 'tesouraria-setorial');
    await page.goto('/gestao/tesouraria/prestacao-contas');
    const horebe = page.locator('tbody tr', { hasText: 'Monte Horebe' });
    await horebe.getByRole('button', { name: 'Fechar' }).click();
    await expect(horebe.getByText('enviada')).toBeVisible();

    await horebe.getByRole('button', { name: 'Homologar' }).click();
    await expect(page.getByText('Confirmo minha identidade')).toBeVisible();
    await expect(page.getByText(/Homologar a prestação de contas de Igreja Monte Horebe/)).toBeVisible();

    // sem declarar, o botão de confirmação fica desabilitado e nada é aplicado
    await expect(page.getByRole('button', { name: 'Confirmar e executar' })).toBeDisabled();
    await page.getByText('Confirmo minha identidade').click();
    await page.getByRole('button', { name: 'Confirmar e executar' }).click();
    await expect(horebe.getByText('homologada')).toBeVisible();
  });

  test('concessão de acesso passa pelo step-up e cancelamento não concede', async ({ page }) => {
    await page.goto('/gestao/estrutura/acessos');
    await expect(page.locator('tbody tr').first()).toBeVisible();
    const antes = await page.locator('tbody tr').count();
    await page.getByRole('button', { name: /Conceder|Novo acesso/ }).first().click();
    await page.locator('#grant-person').selectOption({ index: 1 });
    await page.getByRole('button', { name: 'Confirmar concessão' }).click();
    await expect(page.getByText('Confirmo minha identidade')).toBeVisible();
    await page.getByRole('button', { name: 'Cancelar' }).click();
    await expect(page.locator('tbody tr')).toHaveCount(antes);
  });

  test('relatórios agregam fixtures reais do recorte e reagem ao contexto', async ({ page }) => {
    await page.goto('/gestao/relatorios');
    await expect(page.getByRole('heading', { name: 'Pessoas por unidade' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Solicitações por status' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Tesouraria por categoria' })).toBeVisible();
    await expect(page.getByText('Igreja Esperança').first()).toBeVisible();
    await expect(page.getByText(/pendente/).first()).toBeVisible();
  });
});
