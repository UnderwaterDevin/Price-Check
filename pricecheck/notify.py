"""Pushover phone notifications."""

from __future__ import annotations

import requests


class NotifyError(Exception):
    """Raised when a notification cannot be delivered."""


class PushoverNotifier:
    """Send push notifications via Pushover (https://pushover.net/api)."""

    ENDPOINT = "https://api.pushover.net/1/messages.json"

    # Pushover hard-limits message bodies to 1024 characters.
    MAX_MESSAGE = 1024

    def __init__(self, token: str, user: str, timeout: float = 15.0, session=None):
        if not token or not user:
            raise ValueError("PushoverNotifier requires both token and user.")
        self._token = token
        self._user = user
        self._timeout = timeout
        self._session = session or requests.Session()

    def send(
        self,
        message: str,
        title: str = "Price-Check",
        url: str | None = None,
        url_title: str | None = None,
    ) -> None:
        payload = {
            "token": self._token,
            "user": self._user,
            "title": title[:250],
            "message": message[: self.MAX_MESSAGE],
        }
        if url:
            payload["url"] = url
            if url_title:
                payload["url_title"] = url_title[:100]

        try:
            resp = self._session.post(self.ENDPOINT, data=payload, timeout=self._timeout)
        except requests.RequestException as exc:
            raise NotifyError(f"Network error sending Pushover message: {exc}") from exc

        if resp.status_code != 200:
            detail = _safe_errors(resp)
            raise NotifyError(f"Pushover returned HTTP {resp.status_code}: {detail}")


def _safe_errors(resp) -> str:
    try:
        body = resp.json()
    except ValueError:
        return resp.text[:200]
    errors = body.get("errors")
    if errors:
        return "; ".join(str(e) for e in errors)
    return str(body)[:200]
