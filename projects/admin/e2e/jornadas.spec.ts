import { expect, test } from '@playwright/test';
import { choosePSelect, loginAs } from './helpers';

test.describe('jornadas do backoffice mockado', () => {
  test('7.1 — secretaria: da ficha da pessoa à solicitação aprovada com documento emitido', async ({ page }) => {
    await loginAs(page, 'secretaria-setorial');
    await page.goto('/gestao/pessoas');
    await page.locator('tbody tr', { hasText: 'Maria Fernanda Ribeiro' }).filter({ hasText: 'Igreja de Vila Constância' }).first().locator('.person-name-button').click();
    await expect(page.getByRole('dialog', { name: 'Ficha da pessoa' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Solicitações' })).toBeVisible();

    await page.getByRole('button', { name: 'Iniciar solicitação/documento' }).click();
    await choosePSelect(page, 'request-type', 'Declaração de vínculo');
    await page.locator('#request-detail').fill('Declaração para conferência cadastral E2E.');
    await page.getByRole('button', { name: 'Abrir solicitação' }).click();
    await expect(page.getByText(/Solicitação S-.* aberta/).first()).toBeVisible();

    await page.getByRole('link', { name: 'Solicitações', exact: true }).click();
    const row = page.locator('tbody tr', { hasText: 'Declaração de vínculo' }).filter({ hasText: 'Maria Fernanda Ribeiro' }).first();
    await expect(row).toBeVisible();
    await expect(row.getByText('Em análise na Igreja de origem')).toBeVisible();

    await row.getByRole('button', { name: /Abrir detalhes/ }).click();
    await page.getByRole('button', { name: 'Aprovar' }).click();
    await expect(page.getByText(/Solicitação S-.* aprovada/).first()).toBeVisible();
    await page.getByRole('button', { name: 'Fechar detalhes' }).click();

    await page.getByRole('link', { name: 'Documentos', exact: true }).click();
    const documentRow = page.locator('tbody tr', { hasText: 'Declaração de vínculo' }).filter({ hasText: 'Maria Fernanda Ribeiro' }).first();
    await expect(documentRow.getByText('Aguardando emissão')).toBeVisible();
    await documentRow.getByRole('button', { name: 'Emitir' }).click();
    await expect(documentRow.getByText('Emitido')).toBeVisible();
    await expect(documentRow.getByText(/DV-2026\//)).toBeVisible();
  });

  test('7.1 — devolução exige motivo e registra na solicitação', async ({ page }) => {
    await loginAs(page, 'secretaria-setorial');
    await page.goto('/gestao/solicitacoes');
    const row = page.locator('tbody tr', { hasText: 'S-1042' });
    await row.getByRole('button', { name: /Abrir detalhes/ }).click();
    await page.getByRole('button', { name: 'Devolver' }).click();
    await page.locator('#return-reason').fill('Falta comprovante de endereço.');
    await page.getByRole('button', { name: 'Confirmar devolução' }).click();
    await page.getByRole('button', { name: /Devolvidas/ }).click();
    await expect(row.getByText('Devolvida para complementação')).toBeVisible();
    await row.getByRole('button', { name: /Abrir detalhes/ }).click();
    await expect(page.locator('.timeline-detail')).toContainText('Falta comprovante de endereço.');
  });

  test('7.3 — líder substitui participante escolhendo substituto e publica rascunho', async ({ page }) => {
    await page.goto('/gestao/escalas');

    const row = page.locator('tbody tr', { hasText: 'ES-902' });
    await row.getByRole('button', { name: 'Detalhe' }).click();
    await expect(page.getByText('Outras atribuições do mesmo evento')).toBeVisible();

    await page.locator('#substitute-select').selectOption('P-0001');
    await page.getByRole('button', { name: 'Substituir participante' }).click();
    await expect(page.getByText(/substituído por Maria Fernanda Ribeiro/).first()).toBeVisible();

    await page.keyboard.press('Escape');
    const draft = page.locator('tbody tr', { hasText: 'ES-905' });
    await expect(draft.getByText('rascunho')).toBeVisible();
    await draft.getByRole('button', { name: 'Detalhe' }).click();
    await page.getByRole('button', { name: 'Publicar escala' }).click();
    await expect(page.getByText(/Escala ES-.* publicada/).first()).toBeVisible();
  });

  test('7.4 — tesouraria cria, confirma, filtra e estorna lançamento', async ({ page }) => {
    await loginAs(page, 'tesouraria-setorial');
    await page.goto('/gestao/tesouraria/lancamentos');
    await expect(page.locator('tbody tr')).toHaveCount(9);

    await page.getByRole('button', { name: 'Novo lançamento' }).click();
    await page.locator('#tx-description').fill('Oferta E2E');
    await page.locator('#tx-value').fill('250');
    await page.getByRole('button', { name: 'Criar lançamento' }).click();
    await expect(page.locator('tbody tr')).toHaveCount(10);

    const created = page.locator('tbody tr', { hasText: 'Oferta E2E' });
    await created.getByRole('button', { name: 'Confirmar' }).click();
    await expect(page.getByText(/Lançamento L-.* conciliado/).first()).toBeVisible();
    await expect(created.getByText('conciliado')).toBeVisible();

    await created.getByRole('button', { name: 'Estornar' }).click();
    await page.locator('#estorno-motivo').fill('Lançamento registrado em duplicidade no culto.');
    await page.getByRole('button', { name: 'Confirmar estorno' }).click();
    await expect(created.getByText('estornado', { exact: true })).toBeVisible();

    const filters = page.locator('.filters', { hasText: 'Período' });
    await filters.locator('select').first().selectOption('2026-11');
    await expect(page.locator('tbody tr')).toHaveCount(6);
  });

  test('7.5 — administração concede com prévia de menu e registra trilha', async ({ page }) => {
    await page.goto('/gestao/estrutura/acessos');
    await page.getByRole('button', { name: 'Conceder papel' }).click();

    await page.locator('#grant-person').selectOption('P-0001');
    await page.locator('#grant-role').selectOption('TESOUREIRO');

    const preview = page.locator('.preview');
    await expect(preview.getByText('Tesouraria', { exact: true })).toBeVisible();
    await expect(preview.getByText(/Cargo eclesiástico declarado:/)).toBeVisible();

    await page.getByRole('button', { name: 'Confirmar concessão' }).click();
    await expect(page.getByText('Confirmo minha identidade')).toBeVisible();
    await page.getByText('Confirmo minha identidade').click();
    await page.getByRole('button', { name: 'Confirmar e executar' }).click();
    await expect(page.getByText(/Acesso AC-.* concedido/).first()).toBeVisible();
    await expect(page.locator('.audit-event', { hasText: 'Concessão de acesso' })).toBeVisible();

    const grantRow = page.locator('tbody tr', { hasText: 'Maria Fernanda Ribeiro' }).first();
    await grantRow.getByRole('button', { name: 'Revogar' }).click();
    await page.getByText('Confirmo minha identidade').click();
    await page.getByRole('button', { name: 'Confirmar e executar' }).click();
    await expect(page.locator('.audit-event', { hasText: 'Revogação de acesso' })).toBeVisible();
  });
});
