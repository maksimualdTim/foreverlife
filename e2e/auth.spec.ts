import { accounts, signIn, signInAndWait, expect, test } from './support';

test.describe('authentication', () => {
  test('wrong credentials keep the visitor on the form with an error', async ({
    page,
  }) => {
    await signIn(page, accounts.partner.local, 'wrong-password');
    await expect(
      page.getByRole('alert').or(page.getByText('Неверный')).first(),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('sign-in keeps tokens in HttpOnly cookies and survives reloads @mobile', async ({
    page,
    context,
  }) => {
    await signInAndWait(page, accounts.partner.local);

    const cookies = await context.cookies();
    const access = cookies.find((cookie) => cookie.name === 'fl_at');
    const refresh = cookies.find((cookie) => cookie.name === 'fl_rt');
    expect(access?.httpOnly).toBe(true);
    expect(refresh?.httpOnly).toBe(true);
    expect(access?.sameSite).toBe('Lax');
    // Not remembered: the refresh cookie ends with the browser session.
    expect(refresh?.expires).toBe(-1);
    expect(await page.evaluate(() => document.cookie)).not.toContain('fl_');

    await page.reload();
    await expect(page).toHaveURL(/\/office$/);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  });

  test('an expired access token is rotated before the page renders', async ({
    page,
    context,
  }) => {
    await signInAndWait(page, accounts.partner.local);
    const before = (await context.cookies()).find(
      (cookie) => cookie.name === 'fl_rt',
    )?.value;

    await context.clearCookies({ name: 'fl_at' });
    await page.goto('/office/balance');

    await expect(page).toHaveURL(/\/office\/balance$/);
    const after = await context.cookies();
    expect(after.find((cookie) => cookie.name === 'fl_at')).toBeDefined();
    expect(after.find((cookie) => cookie.name === 'fl_rt')?.value).not.toBe(
      before,
    );
  });

  test('a revoked session sends the visitor to sign in again', async ({
    page,
    context,
  }) => {
    await signInAndWait(page, accounts.partner.local);
    await context.addCookies([
      {
        name: 'fl_at',
        value: 'x'.repeat(96),
        url: 'http://localhost:3000',
        httpOnly: true,
      },
    ]);
    await context.clearCookies({ name: 'fl_rt' });

    const fresh = await context.newPage();
    await fresh.goto('/office/status');
    await expect(fresh).toHaveURL(/\/login\?next=%2Foffice%2Fstatus$/);
    expect(
      (await context.cookies()).find((cookie) => cookie.name === 'fl_at'),
    ).toBeUndefined();
  });

  test('sign-in returns to the page that asked for it, never to another site', async ({
    page,
  }) => {
    await page.goto('/office/partners');
    await expect(page).toHaveURL(/\/login\?next=%2Foffice%2Fpartners$/);
    await signIn(page, accounts.partner.local, undefined, page.url());
    await expect(page).toHaveURL(/\/office\/partners$/);
    await page.waitForLoadState('networkidle');

    await page.context().clearCookies();
    await signIn(
      page,
      accounts.partner.local,
      undefined,
      '/login?next=//evil.example/steal',
    );
    await expect(page).toHaveURL(/localhost:3000\/office$/);
  });

  test('signed-in visitors skip the sign-in page; sign-out ends the session', async ({
    page,
    context,
  }) => {
    await signInAndWait(page, accounts.partner.local);
    await page.goto('/login');
    await expect(page).toHaveURL(/\/office$/);

    await page.goto('/office/settings');
    await page.getByRole('button', { name: /Выйти/ }).last().click();
    await expect(page).toHaveURL(/\/login$/);
    expect(
      (await context.cookies()).find((cookie) => cookie.name === 'fl_rt'),
    ).toBeUndefined();

    await page.goto('/office');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('one phone with accounts in two markets chooses the branch', async ({
    page,
  }) => {
    await signIn(page, accounts.branches.local);
    await expect(page).toHaveURL(/\/login\/branch$/);
    await page.getByRole('button', { name: /Казахстан/ }).click();
    await expect(page).toHaveURL(/\/office$/);
    await page.goto('/office/settings');
    await expect(page.getByText('2000002').first()).toBeVisible();
  });

  test('the recovery screen confirms a reset on the sign-in page once', async ({
    page,
  }) => {
    await page.goto('/login?notice=password-reset');
    await expect(
      page.getByText('Пароль изменён. Войдите с новым паролем.'),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
    await page.reload();
    await expect(
      page.getByText('Пароль изменён. Войдите с новым паролем.'),
    ).toHaveCount(0);
  });

  test('recovery starts the Telegram confirmation for a known phone', async ({
    page,
  }) => {
    await page.goto('/forgot-password');
    await page.getByRole('button', { name: /Изменить страну/ }).waitFor();
    await page.waitForLoadState('networkidle');
    await page.locator('input[type="tel"]').fill(accounts.partner.local);
    await page
      .getByRole('button', { name: /Получить|Отправить|Продолжить/ })
      .click();
    await expect(
      page.getByRole('link', { name: /Telegram/ }).first(),
    ).toBeVisible();
    // The pending recovery belongs to this browser's workflow cookie.
    await page.reload();
    await expect(
      page.getByRole('link', { name: /Telegram/ }).first(),
    ).toBeVisible();
    await page
      .getByRole('button', { name: /Изменить номер|другой номер/ })
      .click();
    await expect(page.locator('input[type="tel"]')).toBeVisible();
  });
});
