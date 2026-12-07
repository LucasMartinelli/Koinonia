import { expect, type Page } from '@playwright/test';

const LEGACY_PROFILE_IDS: Record<string, string> = {
  'admin-instancia': 'administrador:sede-ministerio',
  'secretaria-principal': 'secretaria:sede-ministerio',
  'secretaria-setorial': 'secretaria:sede-setorial',
  'secretaria-setorial-sul': 'secretaria:sede-setorial:setor-sul',
  'secretaria-local': 'secretaria:igreja',
  'pastor-dirigente': 'pastor:igreja',
  'tesouraria-local': 'tesouraria:igreja',
  'tesouraria-setorial': 'tesouraria:sede-setorial',
  'coordenador-departamento': 'coordenador:sede-setorial',
  'lider-ministerio': 'lider:igreja',
  multiplo: 'secretaria:igreja'
};

function profileParts(profileId: string): { role: string; level: string } {
  const normalized = LEGACY_PROFILE_IDS[profileId] ?? profileId;
  const [role, level, scope] = normalized.split(':');
  if (scope) {
    throw new Error(`loginAs não preserva variantes concretas de escopo: ${profileId}`);
  }
  return { role, level };
}

export async function openMockDock(page: Page): Promise<void> {
  const trigger = page.getByRole('button', { name: /Abrir contexto de demonstração/ });
  if ((await trigger.getAttribute('aria-expanded')) !== 'true') {
    await trigger.click();
  }
  await expect(page.locator('#mock-context-panel')).toBeVisible();
}

export async function closeMockDock(page: Page): Promise<void> {
  const collapse = page.getByRole('button', { name: /Fechar contexto de demonstração/ });
  if (await collapse.isVisible()) {
    await collapse.click();
  }
  await expect(page.locator('#mock-context-panel')).toHaveCount(0);
}

export async function openUserMenu(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Abrir menu da conta' }).click();
  await expect(page.getByRole('button', { name: 'Minha conta' })).toBeVisible();
}

export async function chooseSelect(page: Page, inputId: string, option: string): Promise<void> {
  await openMockDock(page);
  await page.locator(`#${inputId}`).click();
  await page.locator('.p-select-option').filter({ hasText: option }).first().click();
  await expect(page.locator(`#${inputId}`)).toContainText(option);
}

export async function chooseSimulation(page: Page, option: 'normal' | 'lento' | 'erro' | 'vazio'): Promise<void> {
  const labels: Record<string, string> = {
    normal: 'Normal',
    lento: 'Carregamento lento',
    erro: 'Erro de carregamento',
    vazio: 'Sem registros'
  };
  await openMockDock(page);
  const advanced = page.locator('#mock-simulation-details');
  if ((await advanced.getAttribute('open')) === null) {
    await advanced.locator('summary').click();
  }
  await chooseSelect(page, 'simulacao-select', labels[option]);
}

export async function chooseLevel(page: Page, option: string): Promise<void> {
  await chooseSelect(page, 'level-select', option);
}

export async function chooseRole(page: Page, option: string): Promise<void> {
  await chooseSelect(page, 'role-select', option);
}

const LEVEL_LABELS: Record<string, string> = {
  'sede-ministerio': 'Sede do Ministério',
  'sede-setorial': 'Sede Setorial',
  igreja: 'Igreja'
};

const ROLE_LABELS: Record<string, string> = {
  administrador: 'Administração geral',
  pastor: 'Pastor / dirigente',
  secretaria: 'Secretaria',
  tesouraria: 'Tesouraria',
  recepcao: 'Equipe de recepção',
  coordenador: 'Coordenador de departamento',
  lider: 'Líder de grupo'
};

export async function choosePSelect(page: Page, inputId: string, label: string): Promise<void> {
  await page.locator(`#${inputId}`).click();
  await page.locator('.p-select-option').filter({ hasText: label }).first().click();
  await expect(page.locator(`#${inputId}`)).toContainText(label);
}

export async function loginAs(page: Page, profileId: string): Promise<void> {
  const { role, level } = profileParts(profileId);
  await page.goto('/entrar');
  await chooseSelect(page, 'level-select', LEVEL_LABELS[level] ?? level);
  await chooseSelect(page, 'role-select', ROLE_LABELS[role] ?? role);
  await page.getByRole('button', { name: 'Entrar no protótipo' }).click();
}
