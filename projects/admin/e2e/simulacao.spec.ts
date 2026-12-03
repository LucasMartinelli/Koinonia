import { expect, test } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('paleta de comando e simulação de estados', () => {
  test('paleta abre com botão, filtra pessoas e navega para páginas', async ({ page }) => {
    await page.goto('/gestao/inicio');
    await page.getByRole('button', { name: /Buscar ou comandar/ }).click();
    await expect(page.getByRole('dialog', { name: 'Buscar ou comandar' })).toBeVisible();

    await page.getByLabel('Buscar página, pessoa ou ação').fill('maria');
    await expect(page.getByRole('button', { name: /Maria Exemplo da Silva/ }).first()).toBeVisible();
    await page.getByRole('button', { name: /Maria Exemplo da Silva/ }).first().click();
    await expect(page).toHaveURL(/\/gestao\/pessoas/);
    await expect(page.getByRole('dialog', { name: 'Ficha fictícia' })).toBeVisible();
    await expect(page.getByRole('dialog', { name: 'Ficha fictícia' }).getByText('P-0001')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Ficha fictícia' })).toHaveCount(0);

    await page.getByRole('button', { name: /Buscar ou comandar/ }).click();
    await page.getByLabel('Buscar página, pessoa ou ação').fill('tesouraria');
    await expect(page.getByRole('button', { name: /Painel financeiro|Lançamentos/ }).first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('modo erro mostra banner com retry e esvazia coleções; modo vazio mostra estado vazio', async ({ page }) => {
    await page.goto('/gestao/pessoas');
    await expect(page.locator('tbody tr')).toHaveCount(11);

    await page.locator('#simulacao-select').selectOption('erro');
    await expect(page.getByRole('alert')).toContainText('Falha simulada de carregamento');
    await expect(page.locator('tbody tr')).toHaveCount(1);
    await expect(page.locator('tbody tr')).toContainText(/Nenhuma pessoa|estado vazio|nenhum resultado/i);

    await page.getByRole('button', { name: 'Tentar novamente' }).click();
    await expect(page.locator('tbody tr')).toHaveCount(11);

    await page.locator('#simulacao-select').selectOption('vazio');
    await expect(page.locator('tbody tr')).toHaveCount(1);
    await expect(page.getByText(/Nenhuma pessoa|estado vazio/i).first()).toBeVisible();
    await page.locator('#simulacao-select').selectOption('normal');
  });

  test('modo lento exibe skeleton durante a latência fictícia', async ({ page }) => {
    await page.goto('/gestao/inicio');
    await page.locator('#simulacao-select').selectOption('lento');
    await expect(page.getByLabel('Carregando dados fictícios')).toBeVisible();
    await expect(page.getByText('Simulação de rede lenta — 1,4s de latência fictícia')).toBeVisible();
    await expect(page.getByRole('heading', { name: /Início/ })).toBeVisible({ timeout: 5000 });
  });

  test('edição de lançamento altera descrição e valor em memória', async ({ page }) => {
    await loginAs(page, 'tesouraria-local');
    await page.goto('/gestao/tesouraria/lancamentos');
    const row = page.locator('tbody tr', { hasText: 'Contribuição fictícia — culto domingo' });
    await row.getByRole('button', { name: 'Editar' }).click();
    await expect(page.getByText(/Edição fictícia de L-501/)).toBeVisible();

    await page.locator('#tx-description').fill('Contribuição editada E2E');
    await page.locator('#tx-value').fill('2500');
    await page.getByRole('button', { name: 'Salvar edição simulada' }).click();
    await expect(page.getByText(/atualizado apenas em memória/).first()).toBeVisible();
    await expect(page.locator('tbody tr', { hasText: 'Contribuição editada E2E' })).toBeVisible();
  });

  test('home mostra cockpit computado de atenção e próximos 7 dias', async ({ page }) => {
    await page.goto('/gestao/inicio');
    await expect(page.getByRole('heading', { name: 'Exige atenção no recorte' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Próximos 7 dias' })).toBeVisible();
    await expect(page.getByText(/solicitação\(ões\) pendente\(s\)/)).toBeVisible();
    await expect(page.getByText(/Culto de celebração/)).toBeVisible();
  });
});
