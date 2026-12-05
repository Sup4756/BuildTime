import { Link } from "react-router-dom";
import Money, { money } from "../components/Money";
import { useCart } from "../cart";

export const FREE_SHIPPING_FROM = 500_000;
export const SHIPPING_FEE = 30_000;

export default function Cart() {
  const { items, setQty, remove, subtotal } = useCart();
  const shipping = subtotal >= FREE_SHIPPING_FROM || subtotal === 0 ? 0 : SHIPPING_FEE;

  if (items.length === 0)
    return (
      <main className="page">
        <h1>Giỏ hàng</h1>
        <p>Giỏ trống.</p>
        <Link to="/">Về cửa hàng</Link>
      </main>
    );

  return (
    <main className="page">
      <h1>Giỏ hàng</h1>
      <table>
        <thead>
          <tr>
            <th>Sản phẩm</th>
            <th>Đơn giá</th>
            <th>Số lượng</th>
            <th>Tạm tính</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.product.id}>
              <td>{i.product.name}</td>
              <td><Money value={i.product.price} /></td>
              <td>
                <input
                  type="number"
                  min={1}
                  max={i.product.stock}
                  value={i.qty}
                  onChange={(e) => setQty(i.product.id, Number(e.target.value))}
                  style={{ width: 70 }}
                />
              </td>
              <td><Money value={i.product.price * i.qty} /></td>
              <td>
                <button className="secondary" onClick={() => remove(i.product.id)}>
                  Xóa
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>Tạm tính: <Money value={subtotal} /></p>
      <p>Vận chuyển: <Money value={shipping} /></p>
      <p>
        Tổng: <Money value={subtotal + shipping} />
      </p>
      <Link to="/checkout">
        <button>Đặt hàng</button>
      </Link>
    </main>
  );
}
