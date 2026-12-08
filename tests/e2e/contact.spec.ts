import { expect, test } from '@playwright/test';

// The contact route, checked without sending email: every case below stops before Resend.
// The per-IP rate limit (429) is shared across parallel tests, so it's checked by hand (D29).
const URL = '/api/contact';

const valid = {
  name: 'Test Person',
  email: 'test@example.com',
  organization: 'Example Org',
  enquiryType: 'General',
  message: 'Hello, this is a test message.',
};

test.describe('contact route', () => {
  test.skip(({ isMobile }) => isMobile, 'API checks run once');

  test('rejects other methods', async ({ request }) => {
    const response = await request.get(URL);
    expect(response.status()).toBe(405);
    expect(response.headers()['allow']).toBe('POST');
  });

  test('rejects an oversized body with a message', async ({ request }) => {
    const response = await request.post(URL, { data: { ...valid, message: 'x'.repeat(20000) } });
    expect(response.status()).toBe(413);
    const body = await response.json();
    expect(body).toMatchObject({ ok: false, error: 'too_large' });
    expect(typeof body.message).toBe('string');
  });

  test('rejects a body that is not JSON or a form', async ({ request }) => {
    const response = await request.post(URL, {
      headers: { 'Content-Type': 'application/json' },
      data: '{not json',
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toMatchObject({ ok: false, error: 'bad_request' });
  });

  test('names each invalid field', async ({ request }) => {
    const response = await request.post(URL, {
      data: { name: '', email: 'nope', enquiryType: 'Unknown' },
    });
    expect(response.status()).toBe(422);
    const body = await response.json();
    expect(body.error).toBe('invalid');
    expect(Object.keys(body.fields).sort()).toEqual(['email', 'enquiryType', 'message', 'name']);
  });

  test('accepts form-encoded posts', async ({ request }) => {
    const response = await request.post(URL, { form: { ...valid, email: 'nope' } });
    expect(response.status()).toBe(422);
    expect((await response.json()).fields).toHaveProperty('email');
  });

  test('pretends success when the honeypot is filled', async ({ request }) => {
    const response = await request.post(URL, { data: { ...valid, website: 'https://spam.test' } });
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ ok: true });
  });

  test('refuses a valid message without a Turnstile pass or configuration', async ({ request }) => {
    const response = await request.post(URL, { data: valid });
    // 503 when secrets are missing (CI), 403 when Turnstile rejects the token.
    expect([403, 503]).toContain(response.status());
    expect((await response.json()).ok).toBe(false);
  });
});
