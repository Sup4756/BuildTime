from backend.app.rules import shipping_fee, stock_error, battery_error


def test_shipping_fee():
    assert shipping_fee(0) == 30_000
    assert shipping_fee(499_999) == 30_000
    assert shipping_fee(500_000) == 0
    assert shipping_fee(10_000_000) == 0


def test_stock_error():
    assert stock_error(5, 1) is None
    assert stock_error(5, 5) is None
    assert "hết hàng" in stock_error(0, 1)
    assert "còn 3" in stock_error(3, 4)
    assert stock_error(5, 0) is not None


def test_battery_error():
    assert battery_error("laptop", 92) is None
    assert battery_error("phu-kien", None) is None
    assert battery_error("laptop", None) is not None
    assert battery_error("laptop", 150) is not None
    assert battery_error("phu-kien", 50) is not None
