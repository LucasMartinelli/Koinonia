import { expect, test } from '@playwright/test';
import { chooseProfile, loginAs } from './helpers';

test.describe('fluxos hierárquicos — administração, setor e congregação', () => {
  test('transferência move somente a pessoa por ID após aceite do destino', async ({ page }) => {
    await loginAs(page, 'secretaria-setorial');
    await page.goto('/gestao/pessoas');
    await page.locator('tbody tr', { hasText: 'P-0001' }).getByRole('button', { name: 'Ficha' }).click();
    await page.getByRole('button', { name: 'Iniciar solicitação/documento' }).click();

    await page.locator('#request-type').selectOption('Carta de transferência');
    await page.locator('#request-destino').selectOption('cong-betel');
    await page.locator('#request-detail').fill('Mudança fictícia de residência para outro bairro.');
    await page.getByRole('button', { name: 'Abrir solicitação fictícia' }).click();
    await expect(page.getByText(/aberta apenas em memória/).first()).toBeVisible();

    await page.getByRole('link', { name: 'Solicitações', exact: true }).click();
    const row = page.locator('tbody tr', { hasText: 'Mudança fictícia de residência' });
    await row.getByRole('button', { name: 'Aprovar origem' }).click();
    await expect(page.getByText(/aguarda aceite da unidade de destino/).first()).toBeVisible();

    await page.getByRole('link', { name: 'Pessoas', exact: true }).click();
    const mariaAntes = page.locator('tbody tr', { hasText: 'P-0001' });
    await expect(mariaAntes.first().getByText('Cong. Esperança').first()).toBeVisible();

    await page.getByRole('link', { name: 'Solicitações', exact: true }).click();
    await row.getByRole('button', { name: 'Aceitar destino' }).click();
    await expect(page.getByText(/vínculo movido somente após aceite do destino/).first()).toBeVisible();

    await page.getByRole('link', { name: 'Pessoas', exact: true }).click();
    const mariaDepois = page.locator('tbody tr', { hasText: 'P-0001' });
    await expect(mariaDepois.first().getByText('Cong. Betel').first()).toBeVisible();
    await expect(page.locator('tbody tr', { hasText: 'P-0011' }).getByText('Monte Horebe')).toBeVisible();
  });


  test('transferência entre setores só conclui quando o destino assume a custódia', async ({ page }) => {
    await loginAs(page, 'secretaria-setorial');
    await page.goto('/gestao/pessoas');
    await page.locator('tbody tr', { hasText: 'P-0004' }).getByRole('button', { name: 'Ficha' }).click();
    await page.getByRole('button', { name: 'Iniciar solicitação/documento' }).click();

    await page.locator('#request-type').selectOption('Carta de mudança');
    await page.locator('#request-destino').selectOption('cong-nova');
    await page.locator('#request-detail').fill('Mudança fictícia para outro setor administrativo.');
    await page.getByRole('button', { name: 'Abrir solicitação fictícia' }).click();

    await page.getByRole('link', { name: 'Solicitações', exact: true }).click();
    const row = page.locator('tbody tr', { hasText: 'Mudança fictícia para outro setor administrativo' });
    await row.getByRole('button', { name: 'Aprovar origem' }).click();
    await expect(page.getByText(/aguarda aceite da unidade de destino/).first()).toBeVisible();
    await expect(row.getByRole('button', { name: 'Aceitar destino' })).toBeDisabled();

    await chooseProfile(page, 'Secretaria setorial Sul');
    await page.getByRole('link', { name: 'Solicitações', exact: true }).click();
    await expect(row).toBeVisible();
    await row.getByRole('button', { name: 'Aceitar destino' }).click();
    await expect(page.getByText(/vínculo movido somente após aceite do destino/).first()).toBeVisible();

    await page.getByRole('link', { name: 'Pessoas', exact: true }).click();
    await expect(page.locator('tbody tr', { hasText: 'P-0004' }).getByText('Cong. Nova Aliança')).toBeVisible();
  });

  test('importação simulada valida formato e duplicados antes de importar', async ({ page }) => {
    await page.goto('/gestao/pessoas');
    await expect(page.locator('tbody tr')).toHaveCount(11);

    await page.getByRole('button', { name: 'Importar lista' }).click();
    await page.locator('#import-paste').fill('Importada Fictícia Um; (11) 90000-2001\nMaria Exemplo da Silva; (11) 90000-0001\nLinha Quebrada');
    await expect(page.getByText('1 válidas')).toBeVisible();
    await expect(page.getByText('1 duplicadas')).toBeVisible();
    await expect(page.getByText('1 inválidas')).toBeVisible();

    await page.getByRole('button', { name: 'Confirmar importação simulada' }).click();
    await expect(page.getByText(/importada\(s\) apenas em memória/).first()).toBeVisible();
    await expect(page.locator('tbody tr')).toHaveCount(12);
    await expect(page.getByText('Importada Fictícia Um')).toBeVisible();
  });

  test('calendário mensal mostra eventos, detalhe com escalas e criação navega ao mês', async ({ page }) => {
    await page.goto('/gestao/agenda');
    await expect(page.getByRole('heading', { name: /Dezembro de 2026/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Culto de celebração/ })).toBeVisible();

    await page.getByRole('button', { name: /Escola bíblica dominical/ }).click();
    await expect(page.getByText('Escalas vinculadas no recorte')).toBeVisible();
    await expect(page.getByText(/Professor — Pedro Demonstração Lima/)).toBeVisible();
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: 'Novo evento' }).click();
    await page.locator('#ev-title').fill('Vigília fictícia E2E');
    await page.locator('#ev-date').fill('2027-01-15');
    await page.getByRole('button', { name: 'Simular evento' }).click();

    await expect(page.getByRole('heading', { name: /Janeiro de 2027/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Vigília fictícia E2E/ })).toBeVisible();
  });

  test('repasse sede setorial→congregação cria par e prestação fecha e homologa', async ({ page }) => {
    await loginAs(page, 'tesouraria-setorial');
    await page.goto('/gestao/tesouraria/lancamentos');
    await page.getByRole('button', { name: 'Simular repasse' }).click();
    await page.locator('#repasse-origem').selectOption('sede-norte');
    await page.locator('#repasse-destino').selectOption('cong-betel');
    await page.locator('#repasse-valor').fill('750');
    await page.getByRole('button', { name: 'Simular repasse pareado' }).click();
    await expect(page.getByText(/Repasse interno simulado/).first()).toBeVisible();
    await expect(page.locator('tbody tr', { hasText: 'Repasse interno enviado para Cong. Betel' })).toHaveCount(1);
    await expect(page.locator('tbody tr', { hasText: 'Repasse interno recebido de Cong. Sede Setorial Norte' })).toHaveCount(1);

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
