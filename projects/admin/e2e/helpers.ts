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
  await page.getByRole('button', { name: 'Abrir menu do usuário' }).click();
  await expect(page.getByRole('button', { name: /Restaurar dados iniciais/ })).toBeVisible();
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

export async function openLoginDemo(page: Page): Promise<void> {
  const drawer = page.locator('#login-demo-drawer');
  if ((await drawer.getAttribute('open')) === null) {
    await drawer.locator('summary').click();
  }
  await expect(page.locator('#login-level')).toBeVisible();
}

export async function loginAs(page: Page, profileId: string): Promise<void> {
  const { role, level } = profileParts(profileId);
  await page.goto('/entrar');
  await openLoginDemo(page);
  await page.locator('#login-level').selectOption(level);
  await page.locator('#login-role').selectOption(role);
  await page.getByRole('button', { name: 'Entrar' }).click();
}
