import { accounts, signInAndWait, expect, test } from './support';

const ADMIN_PAGES = [
  '/office/admin/users',
  '/office/admin/products',
  '/office/admin/products/create',
  '/office/admin/categories',
  '/office/admin/categories/create',
  '/office/admin/packages',
  '/office/admin/geography',
  '/office/admin/orders',
  '/office/admin/bonuses',
  '/office/admin/settings/payments',
  '/office/admin/settings/maintenance',
];

test.describe('administration', () => {
  test('partners are refused the admin panel', async ({ page }) => {
    await signInAndWait(page, accounts.partner.local);
    const response = await page.goto('/office/admin/users');
    expect(response?.status()).toBe(403);
  });

  test('every admin screen renders for an administrator', async ({ page }) => {
    await signInAndWait(page, accounts.admin.local, /\/office\/admin\/users$/);

    for (const path of ADMIN_PAGES) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(200);
      await expect(
        page.getByRole('heading', { level: 1 }).first(),
        path,
      ).toBeVisible();
    }
  });

  test('an administrator impersonates a partner and returns', async ({
    page,
  }) => {
    await signInAndWait(page, accounts.admin.local, /\/office\/admin\/users$/);
    await page.goto(`/office/admin/users?search=${accounts.partner.publicId}`);
    await page
      .getByRole('button', { name: /Войти как|Войти в аккаунт|Просмотреть/ })
      .filter({ visible: true })
      .first()
      .click();

    await expect(page).toHaveURL(/\/office$/);
    const banner = page.getByRole('complementary', {
      name: /имперсонац|Режим|администратор/i,
    });
    await expect(
      banner.or(page.getByText('Preview Partner')).first(),
    ).toBeVisible();

    await page
      .getByRole('button', { name: /Вернуться|Выйти из/ })
      .first()
      .click();
    await expect(page).toHaveURL(/\/office\/admin\/users$/);
  });

  test('maintenance closes the partner office until it is switched off', async ({
    browser,
  }) => {
    const admin = await browser.newPage();
    await signInAndWait(admin, accounts.admin.local, /\/office\/admin\/users$/);
    await admin.goto('/office/admin/settings/maintenance');
    const toggle = admin.getByRole('switch').first();
    await toggle.check({ force: true });
    await admin.getByRole('button', { name: /Сохранить/ }).click();
    await expect(toggle).toBeChecked();

    const partner = await browser.newPage();
    await signInAndWait(partner, accounts.partner.local, /\/maintenance$/);
    await expect(
      partner.getByRole('heading', { level: 1 }).first(),
    ).toBeVisible();

    await toggle.uncheck({ force: true });
    await admin.getByRole('button', { name: /Сохранить/ }).click();
    await expect(toggle).not.toBeChecked();
    await partner.goto('/office');
    await expect(partner).toHaveURL(/\/office$/);
  });

  test('partners get a 403 page without the admin navigation; missing records are 404 inside the office', async ({
    page,
  }) => {
    await signInAndWait(page, accounts.partner.local);
    const response = await page.goto('/office/admin/users');
    expect(response?.status()).toBe(403);
    await expect(
      page.getByRole('heading', { name: 'Нет доступа' }),
    ).toBeVisible();
    await expect(page.getByText('Управление')).toHaveCount(0);

    const missing = await page.goto('/office/orders/missing-order');
    expect(missing?.status()).toBe(404);
    await expect(
      page.getByRole('heading', { name: 'Страница не найдена' }),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: /История заказов/ }).first(),
    ).toBeVisible();
  });
});
