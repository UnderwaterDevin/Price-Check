"""Load and validate configuration and secrets."""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

import yaml


class ConfigError(Exception):
    """Raised when configuration or required secrets are missing or invalid."""


@dataclass(frozen=True)
class Favorite:
    name: str
    item_id: str
    threshold: float
    quantity: int


@dataclass(frozen=True)
class Secrets:
    serpapi_key: str
    pushover_token: str
    pushover_user: str


@dataclass(frozen=True)
class Config:
    favorites: list[Favorite]
    quantity_default: int = 1
    realert_drop: float = 0.50
    store_id: str | None = None
    settings: dict = field(default_factory=dict)


def load_config(path: str | os.PathLike = "config.yaml") -> Config:
    """Read config.yaml, validate it, and return a Config."""
    p = Path(path)
    if not p.exists():
        raise ConfigError(
            f"Config file not found: {p}. Copy config.example.yaml to config.yaml and edit it."
        )

    raw = yaml.safe_load(p.read_text()) or {}
    settings = raw.get("settings") or {}

    quantity_default = int(settings.get("quantity_default", 1))
    realert_drop = float(settings.get("realert_drop", 0.50))
    store_id = settings.get("store_id")
    store_id = str(store_id).strip() if store_id not in (None, "") else None

    raw_favorites = raw.get("favorites")
    if not raw_favorites:
        raise ConfigError("Config has no 'favorites'. Add at least one item to watch.")

    favorites: list[Favorite] = []
    seen_ids: set[str] = set()
    for i, entry in enumerate(raw_favorites):
        favorites.append(_parse_favorite(entry, i, quantity_default, seen_ids))

    return Config(
        favorites=favorites,
        quantity_default=quantity_default,
        realert_drop=realert_drop,
        store_id=store_id,
        settings=settings,
    )


def _parse_favorite(
    entry: dict, index: int, quantity_default: int, seen_ids: set[str]
) -> Favorite:
    where = f"favorites[{index}]"
    if not isinstance(entry, dict):
        raise ConfigError(f"{where} must be a mapping, got {type(entry).__name__}.")

    item_id = str(entry.get("item_id", "")).strip()
    name = str(entry.get("name") or item_id or where).strip()

    if not item_id:
        raise ConfigError(f"{where} ('{name}') is missing 'item_id'.")
    if item_id in seen_ids:
        raise ConfigError(f"{where} ('{name}') has duplicate item_id '{item_id}'.")
    seen_ids.add(item_id)

    if "threshold" not in entry:
        raise ConfigError(f"{where} ('{name}') is missing 'threshold'.")
    try:
        threshold = float(entry["threshold"])
    except (TypeError, ValueError):
        raise ConfigError(f"{where} ('{name}') threshold must be a number.")
    if threshold <= 0:
        raise ConfigError(f"{where} ('{name}') threshold must be positive.")

    quantity = int(entry.get("quantity", quantity_default))
    if quantity < 1:
        raise ConfigError(f"{where} ('{name}') quantity must be >= 1.")

    return Favorite(name=name, item_id=item_id, threshold=threshold, quantity=quantity)


def load_secrets(env: dict | None = None) -> Secrets:
    """Read required secrets from the environment (or a provided mapping)."""
    env = os.environ if env is None else env

    serpapi_key = (env.get("SERPAPI_KEY") or "").strip()
    pushover_token = (env.get("PUSHOVER_TOKEN") or "").strip()
    pushover_user = (env.get("PUSHOVER_USER") or "").strip()

    missing = [
        name
        for name, val in (
            ("SERPAPI_KEY", serpapi_key),
            ("PUSHOVER_TOKEN", pushover_token),
            ("PUSHOVER_USER", pushover_user),
        )
        if not val
    ]
    if missing:
        raise ConfigError(
            "Missing required secrets: "
            + ", ".join(missing)
            + ". Set them in .env (local) or repo secrets (GitHub Actions)."
        )

    return Secrets(
        serpapi_key=serpapi_key,
        pushover_token=pushover_token,
        pushover_user=pushover_user,
    )
