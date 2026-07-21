#!/usr/bin/env python3
"""Entry point: check Walmart favorites and push a phone alert on price drops.

Usage:
    python run.py                 # uses config.yaml and state.json
    python run.py --dry-run       # check prices, print deals, send NO notification
    python run.py --config x.yaml --state y.json
"""

from __future__ import annotations

import argparse
import logging
import sys

from pricecheck.config import ConfigError, load_config, load_secrets
from pricecheck.notify import NotifyError, PushoverNotifier
from pricecheck.providers import SerpApiProvider
from pricecheck.runner import evaluate, format_message, notify_deals
from pricecheck.state import State

DEFAULT_CONFIG = "config.yaml"
DEFAULT_STATE = "state.json"


def _load_dotenv() -> None:
    """Minimal .env loader (no dependency). Silently does nothing if absent."""
    from pathlib import Path

    p = Path(".env")
    if not p.exists():
        return
    import os

    for line in p.read_text().splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, val = line.partition("=")
        os.environ.setdefault(key.strip(), val.strip())


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Walmart soda price-drop alerts.")
    parser.add_argument("--config", default=DEFAULT_CONFIG)
    parser.add_argument("--state", default=DEFAULT_STATE)
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Check prices and print deals but do not notify or persist state.",
    )
    parser.add_argument("-v", "--verbose", action="store_true")
    args = parser.parse_args(argv)

    logging.basicConfig(
        level=logging.INFO if args.verbose else logging.WARNING,
        format="%(levelname)s %(message)s",
    )
    log = logging.getLogger("pricecheck")

    _load_dotenv()

    try:
        config = load_config(args.config)
    except ConfigError as exc:
        print(f"Config error: {exc}", file=sys.stderr)
        return 2

    try:
        secrets = load_secrets()
    except ConfigError as exc:
        if args.dry_run:
            # In dry-run we only need the SerpApi key; try a relaxed path.
            import os

            key = (os.environ.get("SERPAPI_KEY") or "").strip()
            if not key:
                print(f"Config error: {exc}", file=sys.stderr)
                return 2
            secrets = None
            serpapi_key = key
        else:
            print(f"Config error: {exc}", file=sys.stderr)
            return 2
    else:
        serpapi_key = secrets.serpapi_key

    if not config.store_id:
        log.warning(
            "No store_id set in config — prices will be Walmart's generic online "
            "price, NOT your local store's Walmart+ delivery price. "
            "Set settings.store_id in config.yaml (see README)."
        )

    provider = SerpApiProvider(api_key=serpapi_key, store_id=config.store_id)
    state = State.load(args.state)

    deals = evaluate(config, provider, state)

    if not deals:
        log.info("No deals this run.")
        print("No deals.")
        return 0

    print(f"{len(deals)} deal(s):")
    print(format_message(deals))

    if args.dry_run:
        print("\n(dry-run: no notification sent, state not saved)")
        return 0

    try:
        notifier = PushoverNotifier(
            token=secrets.pushover_token, user=secrets.pushover_user
        )
        notify_deals(notifier, deals)
    except NotifyError as exc:
        print(f"Notification failed: {exc}", file=sys.stderr)
        # State not saved, so the deal will re-alert next run once delivery works.
        return 1

    state.save(args.state)
    print("Notification sent.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
