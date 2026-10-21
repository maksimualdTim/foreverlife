import { test as base, expect, type Page } from '@playwright/test';

/**
 * Every test is a different visitor address (as a reverse proxy would report
 * it), so Laravel's per-address sign-in limits do not couple the tests.
 */
export const test = base.extend<{ visitorAddress: void }>({
  visitorAddress: [
    async ({ context }, use) => {
      const octet = () => Math.floor(Math.random() * 250) + 1;
      await context.setExtraHTTPHeaders({
        'X-Forwarded-For': `10.${octet()}.${octet()}.${octet()}`,
      });
      await use();
    },
    { auto: true },
  ],
});

export { expect };

/** Accounts created by BrowserAcceptanceSeeder (password "password"). */
export const accounts = {
  partner: { local: '909991111', phone: '+998909991111', publicId: '99911111' },
  admin: { local: '900000000', phone: '+998900000000' },
  branches: { local: '901112233', phone: '+998901112233' },
};

export const PASSWORD = 'password';

/** Signs in through the website form (UZ is the preselected country). */
export async function signIn(
  page: Page,
  local: string,
  password = PASSWORD,
  path = '/login',
): Promise<void> {
  await page.goto(path);
  // The phone widget finishes rendering after hydration.
  await page.getByRole('button', { name: /Изменить страну/ }).waitFor();
  await page.waitForLoadState('networkidle');
  const phone = page.locator('input[type="tel"]');
  await phone.fill(local);
  await page.locator('input[type="password"]').fill(password);
  await page.getByRole('button', { name: 'Войти', exact: true }).click();
}

export async function signInAndWait(
  page: Page,
  local: string,
  url: RegExp = /\/office$/,
) {
  await signIn(page, local);
  await expect(page).toHaveURL(url);
}
