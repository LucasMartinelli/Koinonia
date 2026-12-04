import { expect, type Page } from '@playwright/test';

export async function openMockDock(page: Page): Promise<void> {
  const trigger = page.getByRole('button', { name: /Abrir perfil e unidade/ });
  if ((await trigger.getAttribute('aria-expanded')) !== 'true') {
    await trigger.click();
  }
  await expect(page.locator('#mock-context-panel')).toBeVisible();
}

export async function closeMockDock(page: Page): Promise<void> {
  const collapse = page.getByRole('button', { name: /Fechar perfil e unidade/ });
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
  await chooseSelect(page, 'simulacao-select', labels[option]);
}

export async function chooseProfile(page: Page, option: string): Promise<void> {
  await chooseSelect(page, 'profile-select', option);
}

export async function chooseUnit(page: Page, option: string): Promise<void> {
  await chooseSelect(page, 'unit-select', option);
}

export async function loginAs(page: Page, profileId: string): Promise<void> {
  await page.goto('/entrar');
  await page.locator('#login-profile').selectOption(profileId);
  await page.getByRole('button', { name: 'Entrar' }).click();
}
