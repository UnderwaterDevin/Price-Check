from pricecheck.providers import SerpApiProvider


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
