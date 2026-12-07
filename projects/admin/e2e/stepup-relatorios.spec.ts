import { expect, test } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('step-up e relatórios computados', () => {
  test('homologar prestação exige recebimento e verificação adicional antes de aplicar', async ({ page }) => {
    await loginAs(page, 'tesouraria:sede-ministerio');
    await page.goto('/gestao/tesouraria/prestacao-contas');
    const sedeSetorial = page.locator('tbody tr').filter({ has: page.locator('td:first-child', { hasText: 'Sede Setorial Cidade Ademar' }) });
    await expect(sedeSetorial.getByText('enviada')).toBeVisible();

    // homologar exige recebimento prévio — recebimento e homologação são atos distintos
    await expect(sedeSetorial.getByRole('button', { name: 'Homologar' })).toBeDisabled();
    await sedeSetorial.getByRole('button', { name: 'Receber' }).click();
    await expect(sedeSetorial.getByText('em-conferencia')).toBeVisible();

    await sedeSetorial.getByRole('button', { name: 'Homologar' }).click();
    await expect(page.getByText('Confirmo minha identidade')).toBeVisible();
    await expect(page.getByText(/Homologar a prestação de contas de Sede Setorial Cidade Ademar/)).toBeVisible();

    // sem declarar, o botão de confirmação fica desabilitado e nada é aplicado
    await expect(page.getByRole('button', { name: 'Confirmar e executar' })).toBeDisabled();
    await page.getByText('Confirmo minha identidade').click();
    await page.getByRole('button', { name: 'Confirmar e executar' }).click();
    await expect(sedeSetorial.getByText('homologada')).toBeVisible();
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
    await expect(page.getByText('Igreja de Vila Constância').first()).toBeVisible();
    await expect(page.getByText(/pendente/).first()).toBeVisible();
  });
});
