import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { getOrder, type Order } from "../api";
import Money from "../components/Money";

export default function Confirmation() {
  const [params] = useSearchParams();
  const code = params.get("code") ?? "";
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (code)
      getOrder(code)
        .then(setOrder)
        .catch((e) => setError((e as Error).message));
  }, [code]);

  return (
    <main className="page">
      <h1>Đặt hàng thành công</h1>
      {error && <p className="error">{error}</p>}
      {order && (
        <div className="panel">
          <p>
            Mã đơn: <span className="mono">{order.code}</span>
          </p>
          <p>
            Tổng cộng: <Money value={order.total} />
          </p>
          <p>Trạng thái: {order.status}</p>
          <Link to="/">Tiếp tục mua</Link>
        </div>
      )}
    </main>
  );
}
