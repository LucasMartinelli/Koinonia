import { expect, test } from '@playwright/test';
import { choosePSelect, loginAs } from './helpers';

test.describe('EBD — pedido de revistas e recesso', () => {
  test('superintendência ajusta quantidade com auditoria visível e envia pedido congelado', async ({ page }) => {
    await loginAs(page, 'coordenador:igreja');
    await page.goto('/gestao/ebd');

    await page.getByRole('button', { name: /Revistas/ }).click();
    const dialog = page.getByRole('dialog', { name: /Pedido de revistas/ });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('em elaboração')).toBeVisible();

    const adultos = dialog.locator('tbody tr', { hasText: 'classe de adultos' });
    await expect(adultos.locator('td').nth(2)).toHaveText('5');
    await adultos.locator('input[type=number]').fill('7');
    await adultos.locator('input[type=number]').press('Tab');
    await expect(adultos.getByText('manual')).toBeVisible();

    await dialog.getByRole('button', { name: /Enviar pedido/ }).click();
    await expect(dialog.getByText('pedido enviado')).toBeVisible();
    await expect(dialog.getByRole('button', { name: /Enviar pedido/ })).toBeDisabled();
    await expect(adultos.locator('input[type=number]')).toBeDisabled();
    await expect(adultos.locator('input[type=number]')).toHaveValue('7');
  });

  test('domingo de recesso aparece na consolidação e bloqueia chamada sem virar falta', async ({ page }) => {
    await loginAs(page, 'coordenador:igreja');
    await page.goto('/gestao/ebd');

    await page.getByRole('button', { name: 'Matrículas' }).first().click();
    const matriculas = page.getByRole('dialog', { name: /Matrículas/ });
    await expect(matriculas).toBeVisible();
    await expect(matriculas.getByText(/recesso R/)).toBeVisible();
    await expect(matriculas.locator('.frequencia-grid tbody tr').first().locator('td').nth(1)).toHaveText('R');
    await matriculas.locator('.p-dialog-close-button').click();

    await page.getByRole('button', { name: 'Chamada' }).first().click();
    const chamada = page.getByRole('dialog', { name: /Chamada/ });
    await expect(chamada).toBeVisible();
    await choosePSelect(page, 'ch-data', '01/11/2026');
    await expect(chamada.getByText('Domingo de recesso.')).toBeVisible();
    await expect(chamada.getByRole('button', { name: 'Registrar chamada' })).toBeDisabled();
    await expect(chamada.locator('.chamada-lista input[type=checkbox]').first()).toBeDisabled();
  });
});
