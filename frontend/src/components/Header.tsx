import { Link } from "react-router-dom";
import { useCart } from "../cart";

export default function Header() {
  const { count } = useCart();
  return (
    <header className="header">
      <Link to="/" className="brand">
        Take Ownership
      </Link>
      <nav style={{ display: "flex", gap: 18, alignItems: "center" }}>
        <Link to="/admin/products">Sản phẩm (Admin)</Link>
        <Link to="/admin/orders">Đơn hàng (Admin)</Link>
        <Link to="/cart">
          Giỏ hàng <span className="cart-count" data-testid="cart-count">{count}</span>
        </Link>
      </nav>
    </header>
  );
}
