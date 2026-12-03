import { expect, type Page } from '@playwright/test';

export async function chooseSelect(page: Page, inputId: string, option: string): Promise<void> {
  await page.locator(`#${inputId}`).click();
  await page.locator('.p-select-option').filter({ hasText: option }).first().click();
  await expect(page.locator(`#${inputId}`)).toContainText(option);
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
  await page.getByRole('button', { name: 'Entrar na simulação' }).click();
}
