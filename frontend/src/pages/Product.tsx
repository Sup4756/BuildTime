import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getProduct, type Product as P } from "../api";
import GradeBadge from "../components/GradeBadge";
import BatteryBar from "../components/BatteryBar";
import Money from "../components/Money";
import { useCart } from "../cart";

const GRADE_TEXT: Record<string, string> = {
  A: "Như mới",
  B: "Trầy nhẹ",
  C: "Trầy rõ",
  Parts: "Lấy linh kiện",
};

export default function ProductPage() {
  const { id } = useParams();
  const [p, setP] = useState<P | null>(null);
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState("");
  const { add } = useCart();

  useEffect(() => {
    if (id) getProduct(id).then(setP).catch(() => setP(null));
  }, [id]);

  if (!p) return <main className="page">Không tìm thấy sản phẩm.</main>;

  const canBuy = p.stock > 0;
  const qtyOk = Number.isInteger(qty) && qty >= 1 && qty <= p.stock;

  const addToCart = () => {
    if (!qtyOk) {
      setMsg(`Số lượng phải từ 1 đến ${p.stock}.`);
      return;
    }
    if (add(p, qty)) setMsg("Đã thêm vào giỏ.");
    else setMsg("Không thể thêm số lượng này.");
  };

  return (
    <main className="page">
      <div className="layout-product">
        <div className="panel">
          {p.image ? (
            <img
              src={`/seed/${p.image}`}
              alt={p.name}
              style={{ width: "100%", borderRadius: "12px" }}
            />
          ) : (
            <div style={{ background: "#e3eaec", borderRadius: "12px", aspectRatio: "4/3" }} />
          )}
        </div>
        <div>
          <h1>{p.name}</h1>
          <Money value={p.price} />
          <p>
            <GradeBadge grade={p.grade} /> {GRADE_TEXT[p.grade]}
          </p>
          {p.battery !== null && <BatteryBar value={p.battery} />}
          <p>
            Tồn kho: <span className="mono">{p.stock}</span>
            {p.stock === 0 && <span className="soldout"> Hết hàng</span>}
          </p>
          <p>{p.description}</p>
          <div className="qty">
            <input
              type="number"
              min={1}
              max={p.stock}
              value={qty}
              disabled={!canBuy}
              onChange={(e) => {
                const v = Number(e.target.value);
                setQty(v);
                if (!Number.isInteger(v) || v < 1 || v > p.stock)
                  setMsg(`Số lượng phải từ 1 đến ${p.stock}.`);
                else setMsg("");
              }}
            />
            <button disabled={!canBuy} onClick={addToCart}>
              Thêm vào giỏ
            </button>
          </div>
          {msg && <p>{msg}</p>}
        </div>
      </div>
    </main>
  );
}
