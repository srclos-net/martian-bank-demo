# Copyright (c) 2023 Cisco Systems, Inc. and its affiliates All rights reserved.
# Use of this source code is governed by a BSD-style
# license that can be found in the LICENSE file.

"""Currency conversion for transfers between accounts held in different
currencies. Accounts without a currency are treated as the bank's base
currency (USD)."""

BASE_CURRENCY = "USD"

# Units of each currency per 1 USD. Refreshed daily by the treasury job.
RATES = {
    "USD": 1.0,
    "CAD": 1.37,
    "EUR": 0.92,
    "GBP": 0.79,
}


def account_currency(account):
    return (account.get("currency") or BASE_CURRENCY).upper()


def convert(amount, from_currency=BASE_CURRENCY, to_currency=BASE_CURRENCY):
    """Convert an amount between currencies, rounded for posting."""
    if from_currency not in RATES or to_currency not in RATES:
        raise ValueError(f"unsupported currency pair {from_currency}->{to_currency}")
    rate = RATES[to_currency] / RATES[from_currency]
    return round(amount * rate, 2)
