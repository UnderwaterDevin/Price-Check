from pricecheck.config import Config, Favorite
from pricecheck.providers import PriceProvider, PriceResult, ProviderError
from pricecheck.runner import evaluate, format_message, notify_deals
from pricecheck.state import State


class FakeProvider(PriceProvider):
    """Returns preset prices; raise ProviderError by mapping an id to an Exception."""

    def __init__(self, prices: dict):
        self.prices = prices

    def get_price(self, item_id: str) -> PriceResult:
        val = self.prices[item_id]
        if isinstance(val, Exception):
            raise val
        price, in_stock = val
        return PriceResult(
            item_id=item_id,
            price=price,
            in_stock=in_stock,
            title=f"Item {item_id}",
            url=f"https://www.walmart.com/ip/{item_id}",
        )


def make_config(favorites, realert_drop=0.50):
    return Config(favorites=favorites, quantity_default=1, realert_drop=realert_drop)


DR = Favorite("Dr Pepper", "16919272", threshold=6.48, quantity=2)
COKE = Favorite("Coke", "10450114", threshold=6.99, quantity=1)


def test_deal_below_threshold():
    cfg = make_config([DR])
    provider = FakeProvider({"16919272": (6.00, True)})
    deals = evaluate(cfg, provider, State())
    assert len(deals) == 1
    assert deals[0].price == 6.00


def test_no_deal_above_threshold():
    cfg = make_config([DR])
    provider = FakeProvider({"16919272": (7.50, True)})
    assert evaluate(cfg, provider, State()) == []


def test_out_of_stock_skipped():
    cfg = make_config([DR])
    provider = FakeProvider({"16919272": (6.00, False)})
    assert evaluate(cfg, provider, State()) == []


def test_at_threshold_is_a_deal():
    cfg = make_config([DR])
    provider = FakeProvider({"16919272": (6.48, True)})
    assert len(evaluate(cfg, provider, State())) == 1


def test_dedup_no_realert_when_flat():
    cfg = make_config([DR], realert_drop=0.50)
    state = State()
    provider = FakeProvider({"16919272": (6.00, True)})

    first = evaluate(cfg, provider, state)
    assert len(first) == 1  # first time alerts
    second = evaluate(cfg, provider, state)
    assert second == []  # same price -> silent


def test_dedup_realerts_on_further_drop():
    cfg = make_config([DR], realert_drop=0.50)
    state = State()

    evaluate(cfg, FakeProvider({"16919272": (6.00, True)}), state)
    # Small dip (< realert_drop) -> silent.
    assert evaluate(cfg, FakeProvider({"16919272": (5.80, True)}), state) == []
    # Big dip (>= realert_drop below last alert of 6.00) -> alerts.
    assert len(evaluate(cfg, FakeProvider({"16919272": (5.50, True)}), state)) == 1


def test_rearm_after_going_above_threshold():
    cfg = make_config([DR], realert_drop=0.50)
    state = State()

    evaluate(cfg, FakeProvider({"16919272": (6.00, True)}), state)
    # Back above threshold clears the record.
    evaluate(cfg, FakeProvider({"16919272": (7.99, True)}), state)
    # Same low price now alerts again because it was re-armed.
    assert len(evaluate(cfg, FakeProvider({"16919272": (6.00, True)}), state)) == 1


def test_provider_error_skips_item():
    cfg = make_config([DR, COKE])
    provider = FakeProvider(
        {"16919272": ProviderError("rate limit"), "10450114": (6.00, True)}
    )
    deals = evaluate(cfg, provider, State())
    # Dr Pepper errored and is skipped; Coke still evaluated.
    assert len(deals) == 1
    assert deals[0].favorite.name == "Coke"


def test_format_message():
    cfg = make_config([DR, COKE])
    provider = FakeProvider({"16919272": (6.00, True), "10450114": (6.50, True)})
    deals = evaluate(cfg, provider, State())
    msg = format_message(deals)
    assert "Dr Pepper" in msg
    assert "Coke" in msg
    assert "$6.00" in msg


class FakeNotifier:
    def __init__(self):
        self.sent = []

    def send(self, message, title="Price-Check", url=None, url_title=None):
        self.sent.append(
            {"message": message, "title": title, "url": url, "url_title": url_title}
        )


def test_notify_builds_combined_cart_link():
    cfg = make_config([DR, COKE])
    provider = FakeProvider({"16919272": (6.00, True), "10450114": (6.50, True)})
    deals = evaluate(cfg, provider, State())

    notifier = FakeNotifier()
    notify_deals(notifier, deals)

    assert len(notifier.sent) == 1
    msg = notifier.sent[0]
    # Combined cart link carries both items with their configured quantities.
    assert "16919272|2" in msg["url"]
    assert "10450114|1" in msg["url"]
    assert "2 soda price drops" in msg["title"]


def test_notify_noop_without_deals():
    notifier = FakeNotifier()
    notify_deals(notifier, [])
    assert notifier.sent == []
