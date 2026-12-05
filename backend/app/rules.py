"""Business rules: shipping and stock. The single source of truth."""

FREE_SHIPPING_FROM = 500_000
SHIPPING_FEE = 30_000

NEEDS_BATTERY = {"laptop", "dien-thoai", "may-tinh-bang"}


def shipping_fee(subtotal: int) -> int:
    return 0 if subtotal >= FREE_SHIPPING_FROM else SHIPPING_FEE


def stock_error(stock: int, qty: int) -> str | None:
    """Return an error message, or None when the purchase is allowed."""
    if qty < 1:
        return "Số lượng không hợp lệ."
    if stock <= 0:
        return "Sản phẩm đã hết hàng."
    if qty > stock:
        return f"Chỉ còn {stock} sản phẩm."
    return None


def battery_error(category: str, battery: int | None) -> str | None:
    if category in NEEDS_BATTERY:
        if battery is None or not (0 <= battery <= 100):
            return "Thiết bị cần pin từ 0 đến 100."
    elif battery is not None:
        return "Phụ kiện không có pin."
    return None
