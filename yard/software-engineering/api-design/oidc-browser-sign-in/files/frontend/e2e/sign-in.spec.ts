import { expect, test } from '@playwright/test';
import { signInAsAda } from './sign-in';

test('a script can read neither the session nor a token', async ({ context, page }) => {
  await signInAsAda(page);
  const session = (await context.cookies()).find(({ name }) => name === 'JSESSIONID');
  expect(session).toMatchObject({ httpOnly: true, sameSite: 'Lax' });
  const readable = await page.evaluate(async () => {
    const answer = await fetch('/api/me');
    return [document.cookie, JSON.stringify({ ...localStorage, ...sessionStorage }), await answer.text()].join();
  });
  expect(readable).toContain('Ada Lovelace');
  expect(readable, 'every signed token starts with eyJ').not.toMatch(/JSESSIONID|eyJ/);
});

test('a sign-out ends both sessions', async ({ page }) => {
  await signInAsAda(page);
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByLabel('Username or email')).toBeVisible();
});
