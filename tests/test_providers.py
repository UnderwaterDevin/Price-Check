from pricecheck.providers import SerpApiProvider


class FakeResponse:
    status_code = 200

    def __init__(self, payload):
        self._payload = payload

    def json(self):
        return self._payload


class RecordingSession:
    """Captures the params passed to .get and returns a canned response."""

    def __init__(self, payload):
        self._payload = payload
        self.last_params = None

    def get(self, url, params=None, timeout=None):
        self.last_params = params
        return FakeResponse(self._payload)


def test_parse_price_map():
    data = {
        "product_result": {
            "title": "Dr Pepper Soda, 12 fl oz Cans, 12 Pack",
            "product_page_url": "https://www.walmart.com/ip/dr-pepper/16919272",
            "price_map": {"price": 6.48},
        }
    }
    r = SerpApiProvider.parse("16919272", data)
    assert r.price == 6.48
    assert r.in_stock is True
    assert r.ok is True
    assert "Dr Pepper" in r.title
    assert r.url.endswith("16919272")


def test_parse_string_price_with_dollar():
    data = {"product_result": {"title": "X", "price_map": {"price": "$7.19"}}}
    r = SerpApiProvider.parse("1", data)
    assert r.price == 7.19


def test_parse_primary_offer_fallback():
    data = {"product_result": {"title": "X", "primary_offer": {"offer_price": 5.5}}}
    r = SerpApiProvider.parse("1", data)
    assert r.price == 5.5


def test_parse_out_of_stock():
    data = {
        "product_result": {
            "title": "X",
            "price_map": {"price": 6.0},
            "availability": "out_of_stock",
        }
    }
    r = SerpApiProvider.parse("1", data)
    assert r.in_stock is False
    assert r.ok is False


def test_parse_no_price():
    data = {"product_result": {"title": "X"}}
    r = SerpApiProvider.parse("1", data)
    assert r.price is None
    assert r.ok is False


def test_parse_missing_product_result_uses_fallback_title():
    r = SerpApiProvider.parse("99", {})
    assert r.title == "Item 99"
    assert r.price is None


def test_parse_captures_resolved_store_id():
    data = {
        "product_result": {"title": "X", "price_map": {"price": 6.0}},
        "search_information": {"store_id": "3520"},
    }
    r = SerpApiProvider.parse("1", data)
    assert r.store_id == "3520"


def test_store_id_sent_in_request_params():
    session = RecordingSession({"product_result": {"price_map": {"price": 6.0}}})
    provider = SerpApiProvider(api_key="k", store_id="3520", session=session)
    provider.get_price("16919272")
    assert session.last_params["store_id"] == "3520"
    assert session.last_params["product_id"] == "16919272"


def test_no_store_id_omits_param():
    session = RecordingSession({"product_result": {"price_map": {"price": 6.0}}})
    provider = SerpApiProvider(api_key="k", session=session)
    provider.get_price("16919272")
    assert "store_id" not in session.last_params
