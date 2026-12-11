const { test, expect } = require('@playwright/test');
const { authenticate, uniqueEmail } = require('./helpers');

// Exercises the real path a customer takes: nginx -> dashboard ->
// accounts / transactions -> MongoDB. Money must never be created or lost.

async function openAccounts(request, email) {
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
}

async function listAccounts(request, email) {
  const res = await request.post('/api/accountallaccounts', {
    multipart: { email_id: email },
  });
  expect(res.status()).toBe(200);
  const accounts = (await res.json()).response;
  const byType = Object.fromEntries(accounts.map((a) => [a.account_type, a]));
  return { checking: byType.Checking, savings: byType.Savings };
}

async function transfer(request, from, to, amount) {
  const res = await request.post('/api/transaction', {
    multipart: {
      sender_account_number: from.account_number,
      receiver_account_number: to.account_number,
      sender_account_type: from.account_type,
      receiver_account_type: to.account_type,
      amount: String(amount),
      reason: 'e2e transfer',
    },
  });
  expect(res.status()).toBe(200);
  return (await res.json()).response;
}

test.describe('transfers', () => {
  test.beforeEach(async ({ request }) => {
    await authenticate(request);
  });

  test('whole-unit transfer moves the exact amount', async ({ request }) => {
    const email = uniqueEmail();
    await openAccounts(request, email);
    const before = await listAccounts(request, email);

    const result = await transfer(request, before.checking, before.savings, 25);
    expect(result.approved).toBe(true);

    const after = await listAccounts(request, email);
    expect(after.checking.balance).toBeCloseTo(before.checking.balance - 25, 2);
    expect(after.savings.balance).toBeCloseTo(before.savings.balance + 25, 2);
  });

  test('transfer with cents keeps the books balanced', async ({ request }) => {
    const email = uniqueEmail();
    await openAccounts(request, email);
    const before = await listAccounts(request, email);
    const totalBefore = before.checking.balance + before.savings.balance;

    const result = await transfer(request, before.checking, before.savings, 12.5);
    expect(result.approved).toBe(true);

    const after = await listAccounts(request, email);
    expect(after.checking.balance).toBeCloseTo(before.checking.balance - 12.5, 2);
    expect(after.savings.balance).toBeCloseTo(before.savings.balance + 12.5, 2);
    expect(after.checking.balance + after.savings.balance).toBeCloseTo(totalBefore, 2);
  });
});
