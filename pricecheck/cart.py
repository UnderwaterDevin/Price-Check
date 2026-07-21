"""Build Walmart add-to-cart links.

Walmart supports a one-tap add-to-cart URL of the form:
    https://affil.walmart.com/cart/addToCart?items=ITEM_ID|QTY,ITEM_ID|QTY

Tapping it on a phone (signed into Walmart+) drops every item into the cart.
"""

from __future__ import annotations

from dataclasses import dataclass

ADD_TO_CART_BASE = "https://affil.walmart.com/cart/addToCart"


@dataclass(frozen=True)
class CartItem:
    item_id: str
    quantity: int = 1


def build_cart_link(items: list[CartItem]) -> str:
    """Return an add-to-cart URL for one or more items.

    Raises ValueError if given no items.
    """
    if not items:
        raise ValueError("Cannot build a cart link with no items.")

    parts = []
    for it in items:
        qty = max(1, int(it.quantity))
        parts.append(f"{it.item_id}|{qty}")

    return f"{ADD_TO_CART_BASE}?items={','.join(parts)}"


def product_url(item_id: str) -> str:
    """Canonical Walmart product page URL for an item id."""
    return f"https://www.walmart.com/ip/{item_id}"
