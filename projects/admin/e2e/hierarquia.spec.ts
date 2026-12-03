import { expect, test } from '@playwright/test';

test.describe('fluxos hierárquicos — sede, regional e congregação', () => {
  test('transferência de membro entre congregações move a pessoa ao aprovar', async ({ page }) => {
    await page.goto('/gestao/pessoas');
    await page.locator('tbody tr', { hasText: 'Maria Exemplo da Silva' }).getByRole('button', { name: 'Ficha' }).click();
    await page.getByRole('button', { name: 'Iniciar solicitação/documento' }).click();

    await page.locator('#request-type').selectOption('Carta de transferência');
    await page.locator('#request-destino').selectOption('cong-horebe');
    await page.locator('#request-detail').fill('Mudança fictícia de residência para outro bairro.');
    await page.getByRole('button', { name: 'Abrir solicitação fictícia' }).click();
    await expect(page.getByText(/aberta apenas em memória/).first()).toBeVisible();

    await page.getByRole('link', { name: 'Solicitações', exact: true }).click();
    const row = page.locator('tbody tr', { hasText: 'Mudança fictícia de residência' });
    await row.getByRole('button', { name: 'Aprovar' }).click();
    await expect(page.getByText(/aprovada em memória/).first()).toBeVisible();

    await page.getByRole('link', { name: 'Pessoas', exact: true }).click();
    const maria = page.locator('tbody tr', { hasText: 'Maria Exemplo da Silva' });
    await expect(maria.getByText('Monte Horebe')).toBeVisible();
    await expect(maria.getByText('Cong. Esperança')).toHaveCount(0);
  });

  test('importação simulada valida formato e duplicados antes de importar', async ({ page }) => {
    await page.goto('/gestao/pessoas');
    await expect(page.locator('tbody tr')).toHaveCount(10);

    await page.getByRole('button', { name: 'Importar lista' }).click();
    await page.locator('#import-paste').fill('Importada Fictícia Um; (11) 90000-2001\nMaria Exemplo da Silva; (11) 90000-0001\nLinha Quebrada');
    await expect(page.getByText('1 válidas')).toBeVisible();
    await expect(page.getByText('1 duplicadas')).toBeVisible();
    await expect(page.getByText('1 inválidas')).toBeVisible();

    await page.getByRole('button', { name: 'Confirmar importação simulada' }).click();
    await expect(page.getByText(/importada\(s\) apenas em memória/).first()).toBeVisible();
    await expect(page.locator('tbody tr')).toHaveCount(11);
    await expect(page.getByText('Importada Fictícia Um')).toBeVisible();
  });

  test('calendário mensal mostra eventos, detalhe com escalas e criação navega ao mês', async ({ page }) => {
    await page.goto('/gestao/agenda');
    await expect(page.getByRole('heading', { name: /dezembro de 2026/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Culto de celebração/ })).toBeVisible();

    await page.getByRole('button', { name: /Escola bíblica dominical/ }).click();
    await expect(page.getByText('Escalas vinculadas no recorte')).toBeVisible();
    await expect(page.getByText(/Professor — Pedro Demonstração Lima/)).toBeVisible();
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: 'Novo evento' }).click();
    await page.locator('#ev-title').fill('Vigília fictícia E2E');
    await page.locator('#ev-date').fill('2027-01-15');
    await page.getByRole('button', { name: 'Simular evento' }).click();

    await expect(page.getByRole('heading', { name: /janeiro de 2027/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Vigília fictícia E2E/ })).toBeVisible();
  });

  test('repasse regional→congregação cria par e prestação fecha e homologa', async ({ page }) => {
    await page.goto('/gestao/tesouraria/lancamentos');
    await page.getByRole('button', { name: 'Simular repasse' }).click();
    await page.locator('#repasse-origem').selectOption('setor-norte');
    await page.locator('#repasse-destino').selectOption('cong-betel');
    await page.locator('#repasse-valor').fill('750');
    await page.getByRole('button', { name: 'Simular repasse pareado' }).click();
    await expect(page.getByText(/Repasse simulado/).first()).toBeVisible();
    // fixture L-507 já traz um repasse para Betel — o novo par eleva a contagem para 2
    await expect(page.locator('tbody tr', { hasText: 'Repasse fictício para Cong. Betel' })).toHaveCount(2);
    await expect(page.locator('tbody tr', { hasText: 'Repasse recebido de Regional Norte' })).toHaveCount(1);

    await page.getByLabel('Seções da tesouraria').getByRole('link', { name: 'Prestação de contas' }).click();
    const horebe = page.locator('tbody tr', { hasText: 'Monte Horebe' });
    await horebe.getByRole('button', { name: 'Fechar' }).click();
    await expect(horebe.getByText('enviada')).toBeVisible();
    await horebe.getByRole('button', { name: 'Homologar' }).click();
    await page.getByText('Confirmo ser a pessoa autenticada').click();
    await page.getByRole('button', { name: 'Confirmar e executar' }).click();
    await expect(horebe.getByText('homologada')).toBeVisible();
  });
});
