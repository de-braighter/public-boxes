import { expect, type Page } from '@playwright/test';

/** Goes through the page of the real identity provider that TestIdentityProvider starts. */
export async function signInAsAda(page: Page): Promise<void> {
  await page.goto('/');
  await page.getByLabel('Username or email').fill('ada');
  await page.getByRole('textbox', { name: 'Password' }).fill('ada');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page.getByText('Signed in as Ada Lovelace')).toBeVisible();
}
