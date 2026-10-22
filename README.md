# ForeverLife website (Next.js)

The public website, shop, partner office and admin panel of ForeverLife. This
app renders every page. All data, rules and authorization live in the Laravel
API (`api_foreverlife`). The browser never talks to Laravel and never sees a
token.

- Next.js 16 (App Router, `src/proxy.ts`, route handlers), React 19, TypeScript
- Tailwind CSS 4, HeroUI 3, i18next (ru, uz, kk)
- A Playwright browser acceptance suite in `e2e/`

`api_foreverlife/docs/web-migration.md` covers the route-by-route migration
from the Inertia app, the removed endpoints and the compatibility decisions.

## Requirements

- Node.js 22+ and npm
- A running `api_foreverlife` (see its README)

## Setup

```bash
cp .env.example .env.local   # then adjust
npm ci
npm run dev                  # http://localhost:3000
```

| Variable | Purpose |
| --- | --- |
| `LARAVEL_API_URL` | Origin of the Laravel API. Server side only. |
| `NEXT_PUBLIC_SITE_URL` | Public origin, used for redirects, canonical URLs, the sitemap and Open Graph. |
| `COOKIE_SECURE` | Sets the `Secure` flag on session cookies. It is on by default in production builds. Set it to `false` only for local runs over plain HTTP. |
| `TRUSTED_PROXY_COUNT` | Number of reverse proxies in front of Next.js that append to `X-Forwarded-For` (default 1). |

To run in production:

1. Run `npm ci && npm run build && npm start`.
2. Set `NEXT_PUBLIC_SITE_URL` to the public origin (for example,
   `https://dev.foreverlife.pro`) in `.env.production` before building. Next.js
   inlines this public variable during the build, so rebuild and restart the
   running process after changing it. Check that `.env.local` or the process
   environment does not override it.
3. Put nginx, or another reverse proxy, in front of Next.js. A typical nginx
   location for HTTPS terminated at nginx is:

   ```nginx
   location / {
       proxy_pass http://127.0.0.1:3000;
       proxy_set_header Host $host;
       proxy_set_header X-Forwarded-Host $host;
       proxy_set_header X-Forwarded-Proto $scheme;
       proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
   }
   ```

Application redirects use `NEXT_PUBLIC_SITE_URL` rather than the internal
upstream address in `request.url`. Without that variable, they fall back to the
request origin for local development.

Laravel rate-limits sign-in, OTP and transfers by the visitor address that
Next.js forwards. For that to work:

- Next.js must not face the internet without that proxy.
- The Next.js host must be listed in Laravel's `TRUSTED_PROXIES`.

Next.js rewrites `/storage/*` (images uploaded in the admin panel) to
Laravel's public disk. Run `php artisan storage:link` on the API.

## How it works

### Authentication: a server-side proxy with HttpOnly cookies

```
browser ──(same-origin, HttpOnly cookies)──▶ Next.js ──(Bearer token, X-Flow-Token)──▶ Laravel /api/v1
```

- **The gateway.** `src/app/api/[...path]/route.ts` is the only API the browser calls. It maps `/api/<path>` to Laravel `/api/v1/<path>`.
  - It attaches the access token from the `fl_at` cookie and the workflow token from `fl_flow`.
  - It strips `access_token`, `refresh_token` and `flow_token` out of Laravel's JSON and stores them as `HttpOnly`, `SameSite=Lax` cookies. `fl_rt` holds the refresh token and the "remember me" choice.
- **Token refresh.** On a 401 the gateway rotates the token pair once with `POST /auth/refresh` and retries. It sends `X-Refresh-Request`, a hash of the refresh token, so Laravel answers concurrent rotations of the same token identically instead of revoking the family.
- **Gateway protections.**
  - Writes from other sites are refused (`Sec-Fetch-Site` / `Origin` check).
  - The browser cannot call `auth/refresh`.
  - Every response is `Cache-Control: private, no-store`.
- **`src/proxy.ts`** runs before every page render. It:
  - rotates an expired access token before server rendering;
  - resolves the page language from the URL prefix, then the remembered choice, and remembers a language chosen through a localized URL;
  - answers the former WordPress URLs with 301 redirects;
  - sends signed-out visitors of `/office/*` to `/login?next=…`.
- **Server reads.** Server components read data with `serverRead()` (`src/lib/api/server.ts`), using the same cookies and never caching. Errors map as follows:
  - 401 → sign-in
  - 403 → `forbidden()`
  - 404 → `notFound()`
  - 503 maintenance → `/maintenance`
- **Sign-out.** `POST /api/auth/logout` revokes the refresh family in Laravel and clears the cookies.
- **What Laravel still owns.** OTP expiry, resend and attempt limits, one-time consumption, and session invalidation after a password change all stay in Laravel. The website only displays the results.

Registration, password recovery and branch selection keep their state in the
Laravel flow session (`X-Flow-Token`, cookie `fl_flow`), exactly like the
mobile app.

### Data and caching

- **Rendering.** Pages are rendered per request (`cacheComponents: false`), as before, because prices depend on the market and the header on the account.
- **Mutations.** Client mutations use the typed client in `src/lib/api/client.ts` and `useApiForm` (`src/lib/forms/use-api-form.ts`). They then call `router.refresh()` so the server-rendered data is read again.
- **Links.** Links do not prefetch by default (`src/components/link.tsx`). This matches the Inertia behaviour and avoids authenticated renders on hover.
- **Content and SEO.**
  - Texts and media of the static website pages are in `src/content/*.json`.
  - SEO tags and JSON-LD are built in `src/lib/seo.ts`.
  - `sitemap.xml` and `robots.txt` are built in `src/app/sitemap.xml` and `src/app/robots.txt`.

### Layout of `src/`

| Path | Contents |
| --- | --- |
| `app/(shell)/[locale]` | Website and shop pages (`/ru`, `/uz`, `/kk`) |
| `app/(shell)/office` | Partner office |
| `app/(admin)/office/admin` | Admin panel (admin role only; Laravel authorizes every call) |
| `app/(auth)` | Sign-in, branch selection, registration, password recovery |
| `app/api` | The gateway to Laravel and the region cookie |
| `views/` | Page components (client components that receive server data) |
| `features/`, `components/`, `layouts/` | UI building blocks |
| `lib/api` | Gateway, server reads, typed client and error mapping |

## Checks

```bash
npm run typecheck
npm run lint
npm run check:i18n     # every key in ru/uz/kk, interpolation parity
npm run build
```

### Browser acceptance (Playwright)

The suite runs complete journeys on desktop and mobile viewports:

- sign-in and branch selection
- shop and checkout
- partner office
- admin panel, impersonation and maintenance
- gateway security

It runs against running applications:

```bash
# api_foreverlife, APP_ENV=testing and DB_DATABASE=foreverlife_mobile_test
php artisan migrate:fresh --seed --seeder=BrowserAcceptanceSeeder
php artisan serve --port=8000

# here
npm run build && npm start
npx playwright install chromium   # once
npm run test:e2e
```

The journeys change data (orders, balances, passwords), so reseed before
rerunning. Each test sends its own `X-Forwarded-For` so that Laravel's
per-address sign-in limits do not couple the tests.
