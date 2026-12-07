import { expect, test } from '@playwright/test';
import { chooseSimulation, loginAs } from './helpers';

test.describe('paleta de comando e simulação de estados', () => {
  test('paleta abre com botão, filtra pessoas e navega para páginas', async ({ page }) => {
    await page.goto('/gestao/inicio');
    await page.getByRole('button', { name: /Buscar/ }).click();
    await expect(page.getByRole('dialog', { name: 'Buscar' })).toBeVisible();

    await page.getByLabel('Buscar página, pessoa ou ação').fill('maria');
    await expect(page.getByRole('button', { name: /Maria Fernanda Ribeiro/ }).first()).toBeVisible();
    await page.getByRole('button', { name: /Maria Fernanda Ribeiro/ }).first().click();
    await expect(page).toHaveURL(/\/gestao\/pessoas/);
    await expect(page.getByRole('dialog', { name: 'Ficha da pessoa' })).toBeVisible();
    await expect(page.getByRole('dialog', { name: 'Ficha da pessoa' }).getByText('P-0001')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Ficha da pessoa' })).toHaveCount(0);

    await page.getByRole('button', { name: /Buscar/ }).click();
    await page.getByLabel('Buscar página, pessoa ou ação').fill('tesouraria');
    await expect(page.getByRole('button', { name: /Painel financeiro|Lançamentos/ }).first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('modo erro mostra banner com retry e esvazia coleções; modo vazio mostra estado vazio', async ({ page }) => {
    await page.goto('/gestao/pessoas');
    await expect(page.locator('tbody tr')).toHaveCount(35);

    await chooseSimulation(page, 'erro');
    await expect(page.getByRole('alert')).toContainText('Não foi possível carregar os dados.');
    await expect(page.locator('tbody tr')).toHaveCount(1);
    await expect(page.locator('tbody tr')).toContainText(/Não foi possível carregar a listagem/i);

    await page.getByRole('button', { name: 'Tentar novamente' }).click();
    await expect(page.locator('tbody tr')).toHaveCount(35);

    await chooseSimulation(page, 'vazio');
    await expect(page.locator('tbody tr')).toHaveCount(1);
    await expect(page.getByText(/Nenhuma pessoa|estado vazio/i).first()).toBeVisible();
    await chooseSimulation(page, 'normal');
  });

  test('modo lento exibe skeleton durante a latência fictícia', async ({ page }) => {
    await page.goto('/gestao/inicio');
    await chooseSimulation(page, 'lento');
    await expect(page.getByLabel('Carregando dados')).toBeVisible();
    await expect(page.getByText('Carregando dados…')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 5000 });
  });

  test('edição de lançamento altera descrição e valor em memória', async ({ page }) => {
    await loginAs(page, 'tesouraria-local');
    await page.goto('/gestao/tesouraria/lancamentos');
    const row = page.locator('tbody tr', { hasText: 'L-501' });
    await row.getByRole('button', { name: 'Editar' }).click();
    await expect(page.getByText(/Edição de L-501/)).toBeVisible();

    await page.locator('#tx-description').fill('Contribuição editada E2E');
    await page.locator('#tx-value').fill('2500');
    await page.getByRole('button', { name: 'Salvar alterações' }).click();
    await expect(page.getByText(/Lançamento L-501 atualizado/).first()).toBeVisible();
    await expect(page.locator('tbody tr', { hasText: 'Contribuição editada E2E' })).toBeVisible();
  });

  test('home mostra pendências operacionais e agenda da semana', async ({ page }) => {
    await loginAs(page, 'secretaria-local');
    await page.goto('/gestao/inicio');
    await expect(page.getByRole('heading', { name: 'Pendências' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Agenda' })).toBeVisible();
    await expect(page.locator('.pendency-list').getByText(/^Cadastros$/)).toBeVisible();
    await expect(page.locator('.pendency-list').getByText(/Aguardando decisão da autoridade responsável/)).toBeVisible();
    await expect(page.getByText(/Culto de celebração/).first()).toBeVisible();
  });

  test('atalhos da home abrem fluxos e filtros operacionais correspondentes', async ({ page }) => {
    await loginAs(page, 'secretaria-local');
    await page.goto('/gestao/inicio');

    await page.getByRole('link', { name: /Cadastrar pessoa/ }).click();
    await expect(page).toHaveURL(/\/gestao\/pessoas\?acao=nova/);
    await expect(page.getByRole('dialog', { name: /Nova pessoa|Cadastrar pessoa/ })).toBeVisible();
    await page.keyboard.press('Escape');

    await page.goto('/gestao/inicio');
    await page.locator('.pendency-item', { hasText: 'Cadastros' }).first().click();
    await expect(page).toHaveURL(/\/gestao\/pessoas\?(completude=pendente|pendencia=)/);
    await expect(page.getByRole('heading', { name: 'Pessoas' })).toBeVisible();
  });
});
