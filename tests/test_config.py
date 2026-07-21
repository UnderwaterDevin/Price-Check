import textwrap

import pytest

from pricecheck.config import ConfigError, load_config, load_secrets


def write(tmp_path, text):
    p = tmp_path / "config.yaml"
    p.write_text(textwrap.dedent(text))
    return p


def test_valid_config(tmp_path):
    p = write(
        tmp_path,
        """
        settings:
          quantity_default: 3
          realert_drop: 0.25
        favorites:
          - name: Dr Pepper
            item_id: "16919272"
            threshold: 6.48
            quantity: 2
          - name: Coke
            item_id: "10450114"
            threshold: 6.99
        """,
    )
    cfg = load_config(p)
    assert cfg.quantity_default == 3
    assert cfg.realert_drop == 0.25
    assert cfg.store_id is None  # not set in this fixture
    assert len(cfg.favorites) == 2
    assert cfg.favorites[0].quantity == 2
    # Falls back to quantity_default when not specified.
    assert cfg.favorites[1].quantity == 3


def test_store_id_parsed(tmp_path):
    p = write(
        tmp_path,
        """
        settings:
          store_id: 3520
        favorites:
          - {name: A, item_id: "1", threshold: 5}
        """,
    )
    cfg = load_config(p)
    assert cfg.store_id == "3520"  # coerced to string


def test_missing_file():
    with pytest.raises(ConfigError):
        load_config("does-not-exist-xyz.yaml")


def test_no_favorites(tmp_path):
    p = write(tmp_path, "settings: {}\nfavorites: []\n")
    with pytest.raises(ConfigError):
        load_config(p)


def test_missing_item_id(tmp_path):
    p = write(
        tmp_path,
        """
        favorites:
          - name: Bad
            threshold: 5.0
        """,
    )
    with pytest.raises(ConfigError):
        load_config(p)


def test_missing_threshold(tmp_path):
    p = write(
        tmp_path,
        """
        favorites:
          - name: Bad
            item_id: "1"
        """,
    )
    with pytest.raises(ConfigError):
        load_config(p)


def test_duplicate_item_id(tmp_path):
    p = write(
        tmp_path,
        """
        favorites:
          - {name: A, item_id: "1", threshold: 5}
          - {name: B, item_id: "1", threshold: 6}
        """,
    )
    with pytest.raises(ConfigError):
        load_config(p)


def test_secrets_ok():
    s = load_secrets(
        {"SERPAPI_KEY": "k", "PUSHOVER_TOKEN": "t", "PUSHOVER_USER": "u"}
    )
    assert s.serpapi_key == "k"
    assert s.pushover_token == "t"
    assert s.pushover_user == "u"


def test_secrets_missing():
    with pytest.raises(ConfigError):
        load_secrets({"SERPAPI_KEY": "k"})
