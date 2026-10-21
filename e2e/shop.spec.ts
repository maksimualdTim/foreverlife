import { accounts, signIn, expect, test } from './support';

test.describe('shop', () => {
  test('a guest adds to cart, signs in and finds the item in the cart', async ({
    page,
  }) => {
    await page.goto('/ru/products/airia');
    await page
      .getByRole('button', { name: /в корзину/i })
      .filter({ visible: true })
      .first()
      .click();
    await expect(page).toHaveURL(/\/login$/);

    await signIn(page, accounts.partner.local, undefined, page.url());
    await expect(page).toHaveURL(/\/ru\/cart$/);
    await expect(
      page.getByRole('link', { name: /airia/i }).first(),
    ).toBeVisible();
    // The header badge comes from the server session.
    await expect(
      page.getByRole('link', { name: /Корзина/ }).first(),
    ).toContainText(/\d/);
  });

  test('a partner changes quantities, checks out and sees the confirmation @mobile', async ({
    page,
  }) => {
    await signIn(
      page,
      accounts.partner.local,
      undefined,
      '/login?next=%2Fru%2Fproducts%2Fairia',
    );
    await expect(page).toHaveURL(/\/ru\/products\/airia$/);
    await page
      .getByRole('button', { name: /в корзину/i })
      .filter({ visible: true })
      .first()
      .click();
    await expect(
      page.getByRole('link', { name: /Корзина/ }).first(),
    ).toContainText(/\d/);
    await page.goto('/ru/cart');

    const quantity = page
      .getByRole('spinbutton')
      .filter({ visible: true })
      .first();
    const before = Number(await quantity.inputValue());
    await page
      .getByRole('button', { name: 'Увеличить количество' })
      .filter({ visible: true })
      .first()
      .click();
    // The server quote is rendered again with the new quantity.
    await expect(quantity).toHaveValue(String(before + 1));

    await page
      .getByRole('link', { name: /Оформить|К оплате|Перейти к оплате/ })
      .first()
      .click();
    await expect(page).toHaveURL(/\/ru\/checkout$/);
    await page
      .getByRole('combobox', { name: /Регион/ })
      .selectOption({ label: 'Preview Tashkent' });
    await page
      .getByRole('button', { name: /Оплатить/ })
      .filter({ visible: true })
      .first()
      .click();

    await expect(page).toHaveURL(/\/ru\/orders\/[^/]+\/confirmation$/);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();

    await page.goto('/office/orders');
    await expect(
      page.getByRole('list').getByRole('link').first(),
    ).toBeVisible();
    await page.goto('/office/balance');
    await expect(page.getByText(/Заказ|Покупка/).first()).toBeVisible();
  });

  test('a partner toggles a favorite and finds it on the favorites page', async ({
    page,
  }) => {
    await signIn(
      page,
      accounts.partner.local,
      undefined,
      '/login?next=%2Fru%2Fproducts%2Fairia',
    );
    await expect(page).toHaveURL(/\/ru\/products\/airia$/);
    const toggle = page
      .getByRole('button', { name: /избранн/i })
      .filter({ visible: true })
      .first();
    const pressed = await toggle.getAttribute('aria-pressed');
    await toggle.click();
    await expect(toggle).toHaveAttribute(
      'aria-pressed',
      pressed === 'true' ? 'false' : 'true',
    );

    await page.goto('/ru/favorites');
    if (pressed !== 'true') {
      await expect(
        page.getByRole('link', { name: /airia/i }).first(),
      ).toBeVisible();
    }
  });

  test('cart and checkout require signing in', async ({ page }) => {
    await page.goto('/ru/checkout');
    await expect(page).toHaveURL(/\/login\?next=%2Fru%2Fcheckout$/);
  });
});
