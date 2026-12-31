import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { signInAsAda } from './sign-in';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test('a customer orders a product by keyboard', async ({ page }) => {
  await signInAsAda(page);
  await page.getByLabel('Product').selectOption({ label: 'Table loom' });
  await page.getByLabel('Quantity').fill('2');
  await page.getByLabel('Quantity').press('Enter');
  await expect(page.getByRole('status')).toHaveText('Your order was placed.');
});

test('the order page breaks no rule of WCAG 2.2 AA that a tool can find', async ({ page }) => {
  await signInAsAda(page);
  await page.getByLabel('Product').focus();
  await page.keyboard.press('Tab');
  await expect(page.getByText('Choose a product.')).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(violations.map(({ id, nodes }) => ({ id, places: nodes.map(({ target }) => target.join(' ')) }))).toEqual([]);
});
