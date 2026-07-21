"""Orchestration: check favorites, dedup, and send one consolidated alert."""

from __future__ import annotations

import logging
from dataclasses import dataclass

from .cart import CartItem, build_cart_link
from .config import Config, Favorite
from .notify import PushoverNotifier
from .providers import PriceProvider, ProviderError
from .state import State

log = logging.getLogger("pricecheck")


@dataclass
class Deal:
    favorite: Favorite
    price: float
    title: str


def evaluate(
    config: Config,
    provider: PriceProvider,
    state: State,
) -> list[Deal]:
    """Fetch every favorite's price and return the deals worth alerting on.

    Side effect: updates `state` (records alerts, re-arms items back above
    threshold). No notification is sent here — that's the caller's job — which
    keeps this pure enough to unit test with a fake provider.
    """
    deals: list[Deal] = []

    for fav in config.favorites:
        try:
            result = provider.get_price(fav.item_id)
        except ProviderError as exc:
            log.warning("Skipping %s (%s): %s", fav.name, fav.item_id, exc)
            continue

        if not result.ok:
            log.info("%s: no price / out of stock", fav.name)
            continue

        price = result.price
        if price > fav.threshold:
            # Above threshold: re-arm so the next drop alerts.
            state.clear(fav.item_id)
            log.info("%s: $%.2f (above $%.2f)", fav.name, price, fav.threshold)
            continue

        if state.should_alert(fav.item_id, price, config.realert_drop):
            deals.append(Deal(favorite=fav, price=price, title=result.title))
            state.record_alert(fav.item_id, price)
            log.info("%s: $%.2f DEAL (<= $%.2f)", fav.name, price, fav.threshold)
        else:
            log.info(
                "%s: $%.2f below threshold but already alerted (last $%.2f)",
                fav.name,
                price,
                state.last_alerted(fav.item_id),
            )

    return deals


def format_message(deals: list[Deal]) -> str:
    """Human-readable body for the push notification."""
    lines = []
    for d in deals:
        lines.append(
            f"• {d.favorite.name}: ${d.price:.2f} (≤ ${d.favorite.threshold:.2f})"
        )
    return "\n".join(lines)


def notify_deals(notifier: PushoverNotifier, deals: list[Deal]) -> None:
    """Send a single consolidated Pushover alert with one combined cart link."""
    if not deals:
        return

    cart_items = [
        CartItem(item_id=d.favorite.item_id, quantity=d.favorite.quantity) for d in deals
    ]
    cart_link = build_cart_link(cart_items)

    count = len(deals)
    title = (
        "🥤 Soda price drop!" if count == 1 else f"🥤 {count} soda price drops!"
    )
    notifier.send(
        message=format_message(deals),
        title=title,
        url=cart_link,
        url_title="🛒 Add all to Walmart cart",
    )
