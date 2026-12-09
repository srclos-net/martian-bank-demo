import pytest

import fx


def test_same_currency_is_unchanged():
    assert fx.convert(100, "USD", "USD") == 100


def test_usd_to_cad():
    assert fx.convert(100, "USD", "CAD") == 137


def test_cad_to_usd():
    assert fx.convert(137, "CAD", "USD") == 100


def test_unknown_currency_rejected():
    with pytest.raises(ValueError):
        fx.convert(10, "USD", "XYZ")


def test_account_without_currency_defaults_to_usd():
    assert fx.account_currency({"balance": 10}) == "USD"
    assert fx.account_currency({"currency": "eur"}) == "EUR"


def test_cents_are_preserved():
    assert fx.convert(12.5, "USD", "USD") == 12.5
    assert fx.convert(19.99, "USD", "CAD") == 27.39
