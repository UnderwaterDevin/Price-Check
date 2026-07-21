import pytest

from pricecheck.cart import CartItem, build_cart_link, product_url


def test_single_item_link():
    link = build_cart_link([CartItem("16919272", 2)])
    assert link == "https://affil.walmart.com/cart/addToCart?items=16919272|2"


def test_multiple_items_link():
    link = build_cart_link(
        [CartItem("16919272", 2), CartItem("10450114", 1)]
    )
    assert link == (
        "https://affil.walmart.com/cart/addToCart?items=16919272|2,10450114|1"
    )


def test_quantity_floor_is_one():
    link = build_cart_link([CartItem("111", 0)])
    assert link.endswith("items=111|1")


def test_empty_raises():
    with pytest.raises(ValueError):
        build_cart_link([])


def test_product_url():
    assert product_url("16919272") == "https://www.walmart.com/ip/16919272"
