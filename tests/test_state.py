from pricecheck.state import State


def test_roundtrip(tmp_path):
    p = tmp_path / "state.json"
    s = State()
    s.record_alert("1", 6.0)
    s.save(p)

    loaded = State.load(p)
    assert loaded.last_alerted("1") == 6.0


def test_load_missing_file(tmp_path):
    s = State.load(tmp_path / "nope.json")
    assert s.last_alerted("1") is None


def test_load_corrupt_file(tmp_path):
    p = tmp_path / "state.json"
    p.write_text("{not json")
    s = State.load(p)  # must not raise
    assert s.last_alerted("1") is None


def test_should_alert_first_time():
    assert State().should_alert("1", 6.0, realert_drop=0.5) is True


def test_should_alert_respects_realert_drop():
    s = State()
    s.record_alert("1", 6.0)
    assert s.should_alert("1", 5.8, realert_drop=0.5) is False
    assert s.should_alert("1", 5.5, realert_drop=0.5) is True


def test_clear_rearms():
    s = State()
    s.record_alert("1", 6.0)
    s.clear("1")
    assert s.should_alert("1", 6.0, realert_drop=0.5) is True
