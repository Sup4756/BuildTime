import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { placeOrder } from "../api";
import { useCart } from "../cart";

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name || !phone || !email || !address) {
      setError("Vui lòng điền đầy đủ thông tin.");
      return;
    }
    try {
      const res = await placeOrder({
        name,
        phone,
        email,
        address,
        items: items.map((i) => ({ product_id: i.product.id, qty: i.qty })),
      });
      clear();
      navigate(`/confirmation?code=${res.code}`);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <main className="page">
      <h1>Đặt hàng</h1>
      <form className="form-grid" onSubmit={submit}>
        <label>
          Họ tên
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          Số điện thoại
          <input value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label>
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Địa chỉ
          <input value={address} onChange={(e) => setAddress(e.target.value)} />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit">Đặt hàng</button>
      </form>
    </main>
  );
}
