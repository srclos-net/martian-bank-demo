const { test, expect } = require('@playwright/test');
const { authenticate } = require('./helpers');

test('home page and ATM directory load', async ({ request }) => {
  await authenticate(request);

  const home = await request.get('/');
  expect(home.status()).toBe(200);
  expect(await home.text()).toContain('<div id="root">');

  const atms = await request.post('/api/atm', { data: {} });
  expect(atms.status()).toBe(200);
  expect((await atms.json()).length).toBeGreaterThan(0);
});
