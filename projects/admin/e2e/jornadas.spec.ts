import { expect, test } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('jornadas do backoffice mockado', () => {
  test('7.1 — secretaria: da ficha da pessoa à solicitação aprovada com documento emitido', async ({ page }) => {
    await loginAs(page, 'secretaria-setorial');
    await page.goto('/gestao/pessoas');
    await page.locator('tbody tr', { hasText: 'P-0001' }).getByRole('button', { name: 'Ficha' }).click();
    await expect(page.getByText('Solicitações desta pessoa no recorte')).toBeVisible();

    await page.getByRole('button', { name: 'Iniciar solicitação/documento' }).click();
    await page.locator('#request-type').selectOption('Declaração de vínculo');
    await page.locator('#request-detail').fill('Finalidade fictícia da jornada E2E.');
    await page.getByRole('button', { name: 'Abrir solicitação fictícia' }).click();
    await expect(page.getByText(/aberta apenas em memória/).first()).toBeVisible();

    await page.getByRole('link', { name: 'Solicitações', exact: true }).click();
    const row = page.locator('tbody tr', { hasText: 'Finalidade fictícia da jornada E2E.' });
    await expect(row).toBeVisible();
    await expect(row.getByText('pendente')).toBeVisible();

    await row.getByRole('button', { name: 'Aprovar' }).click();
    await expect(page.getByText(/aprovada em memória/).first()).toBeVisible();

    await page.getByRole('link', { name: 'Documentos', exact: true }).click();
    await expect(page.locator('tbody tr', { hasText: 'Declaração de vínculo' }).getByText('emitido').first()).toBeVisible();
  });

  test('7.1 — devolução exige motivo e registra na solicitação', async ({ page }) => {
    await loginAs(page, 'secretaria-setorial');
    await page.goto('/gestao/solicitacoes');
    const row = page.locator('tbody tr', { hasText: 'S-1042' });
    await row.getByRole('button', { name: 'Devolver' }).click();
    await page.locator('#return-reason').fill('Falta comprovante fictício de endereço.');
    await page.getByRole('button', { name: 'Confirmar devolução' }).click();
    await expect(row.getByText('devolvida')).toBeVisible();
    await expect(page.getByText(/Devolução: Falta comprovante fictício/)).toBeVisible();
  });

  test('7.3 — líder substitui participante escolhendo substituto e publica rascunho', async ({ page }) => {
    await page.goto('/gestao/escalas');

    const row = page.locator('tbody tr', { hasText: 'ES-902' });
    await row.getByRole('button', { name: 'Detalhe' }).click();
    await expect(page.getByText('Outras atribuições do mesmo evento no recorte')).toBeVisible();

    await page.locator('#substitute-select').selectOption('P-0001');
    await page.getByRole('button', { name: 'Simular substituição' }).click();
    await expect(page.getByText(/substituído por Maria Exemplo da Silva/).first()).toBeVisible();

    await page.keyboard.press('Escape');
    const draft = page.locator('tbody tr', { hasText: 'ES-905' });
    await expect(draft.getByText('rascunho')).toBeVisible();
    await draft.getByRole('button', { name: 'Detalhe' }).click();
    await page.getByRole('button', { name: 'Publicar escala' }).click();
    await expect(page.getByText(/publicada em memória/).first()).toBeVisible();
  });

  test('7.4 — tesouraria cria, confirma, filtra e estorna lançamento', async ({ page }) => {
    await loginAs(page, 'tesouraria-setorial');
    await page.goto('/gestao/tesouraria/lancamentos');
    await expect(page.locator('tbody tr')).toHaveCount(6);

    await page.getByRole('button', { name: 'Novo lançamento' }).click();
    await page.locator('#tx-description').fill('Oferta fictícia E2E');
    await page.locator('#tx-value').fill('250');
    await page.getByRole('button', { name: 'Simular lançamento' }).click();
    await expect(page.locator('tbody tr')).toHaveCount(7);

    const created = page.locator('tbody tr', { hasText: 'Oferta fictícia E2E' });
    await created.getByRole('button', { name: 'Confirmar' }).click();
    await expect(page.getByText(/confirmado\/conciliado apenas em memória/).first()).toBeVisible();
    await expect(created.getByText('conciliado')).toBeVisible();

    await page.locator('tbody tr', { hasText: 'L-501' }).getByRole('button', { name: 'Estornar' }).click();
    await expect(page.getByText(/estornado em memória/).first()).toBeVisible();

    const filters = page.locator('.filters', { hasText: 'Período' });
    await filters.locator('select').first().selectOption('2026-11');
    await expect(page.locator('tbody tr')).toHaveCount(6);
  });

  test('7.5 — administração concede com prévia de menu e registra trilha', async ({ page }) => {
    await page.goto('/gestao/estrutura/acessos');
    await page.getByRole('button', { name: 'Conceder acesso' }).click();

    await page.locator('#grant-person').selectOption('P-0001');
    await page.locator('#grant-role').selectOption('Tesouraria local');

    const preview = page.locator('.preview');
    await expect(preview.getByText('Tesouraria', { exact: true })).toBeVisible();
    await expect(preview.getByText(/Cargo eclesiástico declarado:/)).toBeVisible();

    await page.getByRole('button', { name: 'Simular concessão' }).click();
    await expect(page.getByText('Verificação adicional — simulação de step-up')).toBeVisible();
    await page.getByText('Confirmo ser a pessoa autenticada').click();
    await page.getByRole('button', { name: 'Confirmar e executar' }).click();
    await expect(page.getByText(/concedida em memória/).first()).toBeVisible();
    await expect(page.locator('.audit-event', { hasText: 'Concessão de acesso' })).toBeVisible();

    const grantRow = page.locator('tbody tr', { hasText: 'Maria Exemplo da Silva' }).first();
    await grantRow.getByRole('button', { name: 'Revogar' }).click();
    await expect(page.locator('.audit-event', { hasText: 'Revogação de acesso' })).toBeVisible();
  });
});
