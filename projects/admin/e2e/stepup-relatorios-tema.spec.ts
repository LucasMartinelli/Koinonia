import { expect, test } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('step-up, relatórios computados e white-label', () => {
  test('homologar prestação exige verificação adicional antes de aplicar', async ({ page }) => {
    await loginAs(page, 'tesouraria-setorial');
    await page.goto('/gestao/tesouraria/prestacao-contas');
    const horebe = page.locator('tbody tr', { hasText: 'Monte Horebe' });
    await horebe.getByRole('button', { name: 'Fechar' }).click();
    await expect(horebe.getByText('enviada')).toBeVisible();

    await horebe.getByRole('button', { name: 'Homologar' }).click();
    await expect(page.getByText('Verificação adicional — simulação de step-up')).toBeVisible();
    await expect(page.getByText(/Homologar a prestação de contas fictícia de Cong\. Monte Horebe/)).toBeVisible();

    // sem declarar, o botão de confirmação fica desabilitado e nada é aplicado
    await expect(page.getByRole('button', { name: 'Confirmar e executar' })).toBeDisabled();
    await page.getByText('Confirmo ser a pessoa autenticada').click();
    await page.getByRole('button', { name: 'Confirmar e executar' }).click();
    await expect(horebe.getByText('homologada')).toBeVisible();
  });

  test('concessão de acesso passa pelo step-up e cancelamento não concede', async ({ page }) => {
    await page.goto('/gestao/estrutura/acessos');
    const antes = await page.locator('tbody tr').count();
    await page.getByRole('button', { name: /Conceder|Novo acesso/ }).first().click();
    await page.locator('#grant-person').selectOption({ index: 1 });
    await page.getByRole('button', { name: 'Simular concessão' }).click();
    await expect(page.getByText('Verificação adicional — simulação de step-up')).toBeVisible();
    await page.getByRole('button', { name: 'Cancelar' }).click();
    await expect(page.locator('tbody tr')).toHaveCount(antes);
  });

  test('relatórios agregam fixtures reais do recorte e reagem ao contexto', async ({ page }) => {
    await page.goto('/gestao/relatorios');
    await expect(page.getByRole('heading', { name: 'Pessoas por unidade' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Solicitações por status' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Tesouraria por categoria' })).toBeVisible();
    await expect(page.getByText('Cong. Esperança').first()).toBeVisible();
    await expect(page.getByText(/pendente/).first()).toBeVisible();
  });

  test('tema white-label aplica aliases ao vivo e restaura o padrão', async ({ page }) => {
    await page.goto('/gestao/configuracoes/ministerio');
    await expect(page.getByText('Tema da instância — demonstração ao vivo')).toBeVisible();

    const primaryBefore = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-brand-primary'));
    await page.getByRole('button', { name: /Ministério fictício Vale Verde/ }).click();
    await expect(page.getByText(/aplicado nesta sessão/)).toBeVisible();
    const primaryAfter = await page.evaluate(() => document.documentElement.style.getPropertyValue('--color-brand-primary'));
    expect(primaryAfter).toBe('var(--adb-green-600)');
    expect(primaryAfter).not.toBe(primaryBefore);

    await page.getByRole('button', { name: 'Restaurar AD Belém' }).click();
    const restored = await page.evaluate(() => document.documentElement.style.getPropertyValue('--color-brand-primary'));
    expect(restored).toBe('');
  });
});
