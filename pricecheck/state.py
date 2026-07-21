"""Dedup state so we alert on a *new* drop, not on every run while a price sits low.

We persist, per item, the price at which we last alerted. On the next run:
  * If the item is no longer under threshold, we clear its record (re-arm).
  * If it's under threshold but not meaningfully cheaper than last time, stay quiet.
  * If it newly crossed under threshold, or dropped at least `realert_drop`
    below the last alerted price, we alert again.
"""

from __future__ import annotations

import json
from pathlib import Path


class State:
    def __init__(self, data: dict | None = None):
        # Maps item_id -> last alerted price (float).
        self._last_alerted: dict[str, float] = {}
        if data:
            for k, v in (data.get("last_alerted") or {}).items():
                try:
                    self._last_alerted[str(k)] = float(v)
                except (TypeError, ValueError):
                    continue

    @classmethod
    def load(cls, path: str | Path) -> "State":
        p = Path(path)
        if not p.exists():
            return cls()
        try:
            return cls(json.loads(p.read_text()))
        except (ValueError, OSError):
            # Corrupt/unreadable state should never break a run; start fresh.
            return cls()

    def save(self, path: str | Path) -> None:
        Path(path).write_text(json.dumps({"last_alerted": self._last_alerted}, indent=2))

    def should_alert(self, item_id: str, price: float, realert_drop: float) -> bool:
        """Decide whether a below-threshold price warrants a (new) alert."""
        last = self._last_alerted.get(item_id)
        if last is None:
            return True
        # Only re-alert if it fell at least `realert_drop` further.
        return price <= last - max(0.0, realert_drop)

    def record_alert(self, item_id: str, price: float) -> None:
        self._last_alerted[item_id] = float(price)

    def clear(self, item_id: str) -> None:
        """Re-arm an item (call when it's back above threshold)."""
        self._last_alerted.pop(item_id, None)

    def last_alerted(self, item_id: str) -> float | None:
        return self._last_alerted.get(item_id)
