const { test, expect } = require('@playwright/test');
const { uniqueEmail } = require('./helpers');

// The customer's view: log in, move $12.50 from checking to savings in the
// web app, and check both balances on the accounts page.

const PASSWORD = 'E2eCustomer@2026';

async function newCustomer(request) {
  const email = uniqueEmail();
  const reg = await request.post('/api/users', {
    data: { name: 'E2E Customer', email, password: PASSWORD },
  });
  expect(reg.status(), 'register customer').toBe(200);
  for (const type of ['Checking', 'Savings']) {
    const res = await request.post('/api/accountcreate', {
      multipart: {
        email_id: email,
        account_type: type,
        address: '1 Olympus Mons Way',
        govt_id_number: '000-00-0000',
        government_id_type: 'Passport',
        name: 'E2E Customer',
      },
    });
    expect(res.status(), `create ${type} account`).toBe(200);
  }
  return email;
}

function balanceOf(page, type) {
  return page
    .locator('.card', { hasText: `${type} Account` })
    .locator('strong')
    .first();
}

test('customer transfers $12.50 from checking to savings', async ({ page }) => {
  const token = process.env.BYPASS_TOKEN;
  if (token) {
    await page.goto(`/?shipyard_token=${encodeURIComponent(token)}`);
  }
  const email = await newCustomer(page.request);

  await page.goto('/login');
  await page.getByPlaceholder('Enter email').fill(email);
  await page.getByPlaceholder('Enter password').fill(PASSWORD);
  await page.getByRole('button', { name: /sign in|login/i }).click();

  await expect(balanceOf(page, 'Checking')).toHaveText('$100.00');
  await expect(balanceOf(page, 'Savings')).toHaveText('$100.00');

  await page
    .locator('.card', { hasText: 'Checking Account' })
    .getByRole('button', { name: 'Transfer money' })
    .click();

  const receiver = page.locator('select#receiver_acc_no');
  // The only other account in the list is the customer's savings account.
  await receiver.selectOption({ index: 1 });
  await page.getByPlaceholder('Enter amount to be transferred (in USD)').first().fill('12.50');
  await page.getByPlaceholder('Enter the reason for transfer (Optional)').first().fill('Sample order deposit');
  await page.getByRole('button', { name: 'Transfer', exact: true }).first().click();

  await expect(page).toHaveURL(/\/$/);
  await expect(balanceOf(page, 'Checking')).toHaveText('$87.50');
  await expect(balanceOf(page, 'Savings')).toHaveText('$112.50');
});
