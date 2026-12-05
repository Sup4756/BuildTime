import { useEffect, useState } from "react";
import { getOrders, type Order } from "../api";
import Money from "../components/Money";

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    getOrders().then(setOrders);
  }, []);

  return (
    <main className="page">
      <h1>Đơn hàng</h1>
      {orders.length === 0 && <p>Chưa có đơn hàng nào.</p>}
      {orders.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách</th>
              <th>Điện thoại</th>
              <th>Sản phẩm</th>
              <th>Tổng</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.code}>
                <td className="mono">{o.code}</td>
                <td>{o.customer.name}</td>
                <td className="mono">{o.customer.phone}</td>
                <td>
                  {o.items
                    .map((i) => `${i.name} x${i.qty}`)
                    .join(", ")}
                </td>
                <td><Money value={o.total} /></td>
                <td>{o.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
