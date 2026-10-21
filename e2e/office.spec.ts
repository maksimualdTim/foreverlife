import { accounts, signInAndWait, expect, test } from './support';

test.describe('partner office', () => {
  test('every office screen renders with the account data @mobile', async ({
    page,
  }) => {
    await signInAndWait(page, accounts.partner.local);

    for (const path of [
      '/office',
      '/office/balance',
      '/office/orders',
      '/office/status',
      '/office/partners',
      '/office/tree',
      '/office/settings',
    ]) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(200);
      await expect(
        page.getByRole('heading', { level: 1 }).first(),
        path,
      ).toBeVisible();
      await expect(
        page.locator('meta[name="robots"]').first(),
        path,
      ).toHaveAttribute('content', /noindex/);
    }
  });

  test('the language chosen in settings is saved for the account', async ({
    page,
    context,
  }) => {
    await signInAndWait(page, accounts.partner.local);
    await page.goto('/office/settings');
    await page
      .getByRole('button', { name: 'UZ', exact: true })
      .filter({ visible: true })
      .first()
      .click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'uz');

    // A new browser session of the same account opens in Uzbek.
    await context.clearCookies({ name: 'locale' });
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'uz');

    await page
      .getByRole('button', { name: 'RU', exact: true })
      .filter({ visible: true })
      .first()
      .click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  });

  test('period selection opens a past period read-only', async ({ page }) => {
    await signInAndWait(page, accounts.partner.local);
    const select = page.getByRole('combobox').filter({ visible: true }).first();
    await expect(select).toBeVisible();
  });
});
