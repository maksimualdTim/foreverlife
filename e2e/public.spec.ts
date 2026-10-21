import { expect, test } from './support';

test.describe('public website', () => {
  test('home page keeps its SEO tags and language alternates @mobile', async ({
    page,
  }) => {
    const response = await page.goto('/ru');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(/Forever Life/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /\/ru$/,
    );

    for (const language of ['ru', 'uz', 'kk', 'x-default']) {
      await expect(
        page.locator(`link[rel="alternate"][hreflang="${language}"]`),
      ).toHaveCount(1);
    }

    await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
    const schemas = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    expect(schemas.some((schema) => schema.includes('"Organization"'))).toBe(
      true,
    );
  });

  test('the domain root and the catalogue open in the remembered language', async ({
    page,
    context,
  }) => {
    await context.addCookies([
      { name: 'locale', value: 'uz', url: 'http://localhost:3000' },
    ]);
    await page.goto('/');
    await expect(page).toHaveURL(/\/uz$/);
    await page.goto('/catalog?product_type=perfumery');
    await expect(page).toHaveURL(/\/uz\/catalog\/perfumery$/);
  });

  test('former WordPress URLs redirect permanently', async ({ request }) => {
    const cases: Array<[string, RegExp, number]> = [
      ['/about', /\/ru\/about$/, 301],
      ['/uz/product/velour', /\/uz\/products\/velour$/, 301],
      ['/?p=147', /\/ru\/about$/, 301],
      ['/my-account', /\/login$/, 301],
      ['/ru/packages/pro', /\/ru\/programs\/pro$/, 308],
      ['/ru/about/', /\/ru\/about$/, 308],
    ];

    for (const [path, target, status] of cases) {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status(), path).toBe(status);
      expect(response.headers().location, path).toMatch(target);
    }
  });

  test('unknown pages answer 404 without being indexed', async ({ page }) => {
    const response = await page.goto('/ru/no-such-page');
    expect(response?.status()).toBe(404);
    await expect(page.getByText('404').first()).toBeVisible();
  });

  test('sitemap and robots describe the public pages', async ({ request }) => {
    const sitemap = await request.get('/sitemap.xml');
    expect(sitemap.headers()['content-type']).toContain('application/xml');
    const xml = await sitemap.text();
    expect(xml).toContain('/ru/products/airia');
    expect(xml).toContain('hreflang="x-default"');
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Disallow: /office');
    expect(robots).toContain('Sitemap: ');
  });

  test('product page carries Product structured data', async ({ page }) => {
    await page.goto('/ru/products/airia');
    const schemas = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    expect(schemas.some((schema) => schema.includes('"@type":"Product"'))).toBe(
      true,
    );
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
      'content',
      'product',
    );
  });

  test('catalogue search lists matching products', async ({ page }) => {
    await page.goto('/ru/catalog');
    await page.getByRole('searchbox').first().fill('airia');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/ru\/catalog\?q=airia/);
    await expect(
      page
        .getByRole('heading', { level: 2 })
        .filter({ hasText: /airia/i })
        .first(),
    ).toBeVisible();
  });

  test('guests switch the market and see prices in its currency', async ({
    page,
  }) => {
    await page.goto('/ru/products/airia');
    await expect(page.getByText(/сум/).first()).toBeVisible();
    await page
      .getByRole('combobox', { name: 'Регион и валюта цен' })
      .filter({ visible: true })
      .first()
      .selectOption('KZ');
    await expect(page.getByText(/тг/).first()).toBeVisible();
    const cookies = await page.context().cookies();
    expect(cookies.find((cookie) => cookie.name === 'region')?.value).toBe(
      'KZ',
    );
  });

  test('the language switch keeps the page and remembers the language @mobile', async ({
    page,
  }) => {
    await page.goto('/ru/about');
    await page.getByRole('button', { name: 'UZ', exact: true }).first().click();
    await expect(page).toHaveURL(/\/uz\/about$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'uz');
    await expect
      .poll(
        async () =>
          (await page.context().cookies()).find(
            (cookie) => cookie.name === 'locale',
          )?.value,
      )
      .toBe('uz');
    await expect(
      page.getByRole('heading', { level: 1 }).first(),
    ).not.toHaveText('О компании');
  });
});
