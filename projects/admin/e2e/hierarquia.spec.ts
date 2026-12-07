import { expect, test } from '@playwright/test';
import { choosePSelect, loginAs } from './helpers';

test.describe('fluxos hierárquicos — administração, setor e igreja', () => {
  test('transferência move somente a pessoa por ID após aceite do destino', async ({ page }) => {
    await loginAs(page, 'secretaria-setorial');
    await page.goto('/gestao/pessoas');
    await page.locator('tbody tr', { hasText: 'Maria Fernanda Ribeiro' }).filter({ hasText: 'Igreja de Vila Constância' }).first().locator('.person-name-button').click();
    await page.getByRole('button', { name: 'Iniciar solicitação/documento' }).click();

    await choosePSelect(page, 'request-type', 'Carta de transferência');
    await choosePSelect(page, 'request-destino', 'Igreja Betel');
    await page.locator('#request-detail').fill('Mudança de residência para outro bairro.');
    await page.getByRole('button', { name: 'Abrir solicitação' }).click();
    await expect(page.getByText(/Solicitação S-.* aberta/).first()).toBeVisible();

    await page.getByRole('link', { name: 'Solicitações', exact: true }).click();
    const row = page.locator('tbody tr', { hasText: 'Maria Fernanda Ribeiro' }).first();
    await row.getByRole('button', { name: /Abrir detalhes/ }).click();
    await page.getByRole('button', { name: 'Aprovar origem' }).click();
    await expect(page.getByText(/aguarda aceite da unidade de destino/).first()).toBeVisible();
    await page.getByRole('button', { name: 'Fechar detalhes' }).click();

    await page.getByRole('link', { name: 'Pessoas', exact: true }).click();
    const mariaVila = page.locator('tbody tr', { hasText: 'Maria Fernanda Ribeiro' }).filter({ hasText: 'Igreja de Vila Constância' });
    await expect(mariaVila.first()).toBeVisible();

    await page.getByRole('link', { name: 'Solicitações', exact: true }).click();
    await row.getByRole('button', { name: /Abrir detalhes/ }).click();
    await page.getByRole('button', { name: 'Aceitar destino' }).click();
    await expect(page.getByText(/vínculo movido somente após aceite do destino/).first()).toBeVisible();
    await page.getByRole('button', { name: 'Fechar detalhes' }).click();

    await page.getByRole('link', { name: 'Pessoas', exact: true }).click();
    const mariaBetel = page.locator('tbody tr', { hasText: 'Maria Fernanda Ribeiro' }).filter({ hasText: 'Igreja Betel' });
    await expect(mariaBetel.first()).toBeVisible();
    await expect(mariaVila).toHaveCount(0);
    const mariaHorebe = page.locator('tbody tr', { hasText: 'Maria Fernanda Ribeiro' }).filter({ hasText: 'Igreja Monte Horebe' });
    await expect(mariaHorebe.first()).toBeVisible();
  });


  test('transferência entre setores bloqueia aceite fora da custódia do destino', async ({ page }) => {
    await loginAs(page, 'secretaria-setorial');
    await page.goto('/gestao/pessoas');
    await page.locator('tbody tr', { hasText: 'Pedro Henrique Lima' }).first().locator('.person-name-button').click();
    await page.getByRole('button', { name: 'Iniciar solicitação/documento' }).click();

    await choosePSelect(page, 'request-type', 'Carta de mudança');
    await choosePSelect(page, 'request-destino', 'Igreja Nova Aliança');
    await page.locator('#request-detail').fill('Mudança para outro setor administrativo.');
    await page.getByRole('button', { name: 'Abrir solicitação' }).click();

    await page.getByRole('link', { name: 'Solicitações', exact: true }).click();
    const row = page.locator('tbody tr', { hasText: 'Pedro Henrique Lima' }).first();
    await row.getByRole('button', { name: /Abrir detalhes/ }).click();
    await page.getByRole('button', { name: 'Aprovar origem' }).click();
    await expect(page.getByText(/aguarda aceite da unidade de destino/).first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Aceitar destino' })).toHaveCount(0);
    await expect(page.getByText(/A próxima ação cabe à Igreja Nova Aliança/)).toBeVisible();
  });

  test('importação simulada valida formato e duplicados antes de importar', async ({ page }) => {
    await page.goto('/gestao/pessoas');
    await expect(page.locator('tbody tr')).toHaveCount(35);

    await page.getByRole('button', { name: 'Ações administrativas' }).click();
    await page.getByRole('menuitem', { name: 'Importar lista' }).click();
    await page.locator('#import-paste').fill('Importada Teste Um; (11) 90000-2001\nMaria Fernanda Ribeiro; (11) 90000-0001\nLinha Quebrada');
    await expect(page.getByText('1 válidas')).toBeVisible();
    await expect(page.getByText('1 duplicadas')).toBeVisible();
    await expect(page.getByText('1 inválidas')).toBeVisible();

    await page.getByRole('button', { name: 'Confirmar importação' }).click();
    await expect(page.getByText(/1 pessoa importada/).first()).toBeVisible();
    await expect(page.locator('tbody tr')).toHaveCount(36);
    await expect(page.getByText('Importada Teste Um')).toBeVisible();
  });

  test('calendário mensal mostra eventos, detalhe com escalas e criação navega ao mês', async ({ page }) => {
    // gestão de grade/eventos é função da igreja local — níveis superiores só acompanham
    await loginAs(page, 'secretaria-local');
    await page.goto('/gestao/agenda');
    await expect(page.getByRole('heading', { name: /Dezembro de 2026/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Culto de celebração/ }).first()).toBeVisible();

    await page.getByRole('button', { name: /Escola bíblica dominical/ }).first().click();
    await expect(page.getByRole('heading', { name: 'Escalas vinculadas' })).toBeVisible();
    await expect(page.getByText(/Professor — Daniel Moraes/)).toBeVisible();
    await page.locator('.p-dialog-close-button').click();

    await page.getByRole('button', { name: 'Novo evento' }).click();
    await page.locator('#ev-title').fill('Vigília da família E2E');
    await page.locator('#ev-date').fill('2027-01-15');
    await page.getByRole('button', { name: 'Cadastrar evento' }).click();

    await expect(page.getByRole('heading', { name: /Janeiro de 2027/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Vigília da família E2E/ })).toBeVisible();
  });

  test('repasse Sede Setorial→igreja cria par e prestação separa operação própria da revisão superior', async ({ page }) => {
    await loginAs(page, 'tesouraria-setorial');
    await page.goto('/gestao/tesouraria/lancamentos');
    await page.getByRole('button', { name: 'Novo repasse' }).click();
    await page.locator('#repasse-origem').selectOption('sede-cidade-ademar');
    await page.locator('#repasse-destino').selectOption('cong-betel');
    await page.locator('#repasse-valor').fill('750');
    await page.getByRole('button', { name: 'Criar repasse' }).click();
    await expect(page.getByText(/Repasse interno criado/).first()).toBeVisible();
    await expect(page.locator('tbody tr', { hasText: 'Repasse interno enviado para Igreja Betel' })).toHaveCount(1);
    await expect(page.locator('tbody tr', { hasText: 'Repasse interno recebido de Sede Setorial Cidade Ademar' })).toHaveCount(1);

    await page.getByRole('link', { name: 'Prestação de contas', exact: true }).click();
    const horebe = page.locator('tbody tr', { hasText: 'Monte Horebe' });
    await expect(horebe.getByText('rede subordinada')).toBeVisible();
    await expect(horebe.getByRole('button', { name: 'Fechar e enviar' })).toBeDisabled();

    const propria = page.locator('tbody tr', { hasText: 'Sede Setorial Cidade Ademar' }).filter({ hasText: 'operação própria' });
    await expect(propria.getByText('enviada')).toBeVisible();
    // A prestação da própria sede não se autohomologa: o recebimento cabe à Sede do Ministério.
    await expect(propria.getByRole('button', { name: 'Receber' })).toBeDisabled();
    await expect(propria.getByRole('button', { name: 'Homologar' })).toBeDisabled();
  });
});
