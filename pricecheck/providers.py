"""Price data providers.

A provider turns a Walmart item id into a PriceResult. The abstract base keeps
the rest of the app provider-agnostic; SerpApiProvider is the default backend.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass

import requests

from .cart import product_url


class ProviderError(Exception):
    """Raised when a provider cannot return a usable price for an item."""


@dataclass(frozen=True)
class PriceResult:
    item_id: str
    price: float | None
    in_stock: bool
    title: str
    url: str
    store_id: str | None = None  # the store the price actually came from, if known

    @property
    def ok(self) -> bool:
        """True when we have an actionable price for an in-stock item."""
        return self.price is not None and self.in_stock


class PriceProvider(ABC):
    """Interface for anything that can fetch a Walmart price."""

    @abstractmethod
    def get_price(self, item_id: str) -> PriceResult:
        """Return a PriceResult for the given Walmart item id.

        Implementations should raise ProviderError on hard failures (network,
        auth, rate limit) so the runner can skip the item and continue.
        """
        raise NotImplementedError


class SerpApiProvider(PriceProvider):
    """Fetch Walmart prices via SerpApi's walmart_product engine.

    Docs: https://serpapi.com/walmart-product-api
    """

    ENDPOINT = "https://serpapi.com/search"

    def __init__(
        self,
        api_key: str,
        store_id: str | None = None,
        timeout: float = 30.0,
        session=None,
    ):
        if not api_key:
            raise ValueError("SerpApiProvider requires an api_key.")
        self._api_key = api_key
        # store_id makes SerpApi return the LOCAL store's price (what you'd pay for
        # Walmart+ delivery). Without it you get a generic national/online price.
        self._store_id = str(store_id).strip() if store_id else None
        self._timeout = timeout
        self._session = session or requests.Session()

    def get_price(self, item_id: str) -> PriceResult:
        params = {
            "engine": "walmart_product",
            "product_id": item_id,
            "api_key": self._api_key,
        }
        if self._store_id:
            params["store_id"] = self._store_id
        try:
            resp = self._session.get(self.ENDPOINT, params=params, timeout=self._timeout)
        except requests.RequestException as exc:
            raise ProviderError(f"Network error fetching item {item_id}: {exc}") from exc

        if resp.status_code == 401:
            raise ProviderError("SerpApi rejected the API key (401). Check SERPAPI_KEY.")
        if resp.status_code == 429:
            raise ProviderError("SerpApi rate limit / quota exceeded (429).")
        if resp.status_code >= 400:
            raise ProviderError(
                f"SerpApi returned HTTP {resp.status_code} for item {item_id}."
            )

        try:
            data = resp.json()
        except ValueError as exc:
            raise ProviderError(f"SerpApi returned non-JSON for item {item_id}.") from exc

        if data.get("error"):
            raise ProviderError(f"SerpApi error for item {item_id}: {data['error']}")

        return self.parse(item_id, data)

    @staticmethod
    def parse(item_id: str, data: dict) -> PriceResult:
        """Parse a SerpApi walmart_product response into a PriceResult.

        Kept static and defensive so it can be unit-tested against saved fixtures
        without any network calls.
        """
        product = data.get("product_result") or {}

        title = str(product.get("title") or f"Item {item_id}").strip()
        url = product.get("product_page_url") or product_url(item_id)

        price = _extract_price(product)
        in_stock = _extract_in_stock(product, price)

        # Which store this price reflects (echoed back by SerpApi).
        search_info = data.get("search_information") or {}
        resolved_store = search_info.get("store_id")
        resolved_store = str(resolved_store).strip() if resolved_store else None

        return PriceResult(
            item_id=item_id,
            price=price,
            in_stock=in_stock,
            title=title,
            url=url,
            store_id=resolved_store,
        )


def _extract_price(product: dict) -> float | None:
    """Pull a numeric current price from the several shapes SerpApi may use."""
    # Preferred: price_map.price (a number).
    price_map = product.get("price_map")
    if isinstance(price_map, dict):
        val = _coerce_price(price_map.get("price"))
        if val is not None:
            return val

    # Fallbacks seen across responses.
    for key in ("price", "current_price", "primary_offer"):
        node = product.get(key)
        if isinstance(node, dict):
            val = _coerce_price(node.get("price") or node.get("offer_price"))
            if val is not None:
                return val
        else:
            val = _coerce_price(node)
            if val is not None:
                return val
    return None


def _coerce_price(value) -> float | None:
    if value is None:
        return None
    if isinstance(value, (int, float)):
        return float(value)
    # Strings like "$6.48" or "6.48".
    cleaned = str(value).replace("$", "").replace(",", "").strip()
    if not cleaned:
        return None
    try:
        return float(cleaned)
    except ValueError:
        return None


def _extract_in_stock(product: dict, price: float | None) -> bool:
    """Best-effort stock detection; defaults to in-stock when we have a price."""
    for key in ("in_stock", "available", "availability"):
        if key in product:
            val = product[key]
            if isinstance(val, bool):
                return val
            text = str(val).strip().lower()
            if text in {"out_of_stock", "out of stock", "unavailable", "false", "no"}:
                return False
            if text in {"in_stock", "in stock", "available", "true", "yes"}:
                return True
    # No explicit signal: treat a present price as purchasable.
    return price is not None
