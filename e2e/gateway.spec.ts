import { expect, test } from './support';

test.describe('API gateway', () => {
  test('cross-site writes are refused', async ({ request }) => {
    const response = await request.post('/api/login', {
      headers: {
        Origin: 'https://evil.example',
        'Sec-Fetch-Site': 'cross-site',
      },
      data: { phone: '+998909991111', password: 'password' },
    });
    expect(response.status()).toBe(403);
  });

  test('token rotation is not reachable from the browser', async ({
    request,
  }) => {
    const response = await request.post('/api/auth/refresh', {
      headers: { 'Sec-Fetch-Site': 'same-origin' },
      data: { refresh_token: 'x' },
    });
    expect(response.status()).toBe(404);
  });

  test('responses are private and never contain tokens', async ({
    request,
  }) => {
    const response = await request.post('/api/login', {
      headers: { 'Sec-Fetch-Site': 'same-origin' },
      data: { phone: '+998909991111', password: 'password' },
    });
    expect(response.status()).toBe(200);
    expect(response.headers()['cache-control']).toContain('no-store');
    const body = await response.json();
    expect(body.access_token).toBeUndefined();
    expect(body.refresh_token).toBeUndefined();
    expect(body.user.publicId).toBe('99911111');

    const session = await (await request.get('/api/session')).json();
    expect(session.user.publicId).toBe('99911111');
  });

  test('guests get 401 from protected operations', async ({ request }) => {
    const response = await request.get('/api/balance');
    expect(response.status()).toBe(401);
  });
});
