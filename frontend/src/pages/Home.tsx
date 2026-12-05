import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMeta, getProducts, type Category, type Grade, type Product } from "../api";
import GradeBadge from "../components/GradeBadge";
import Money from "../components/Money";

async function fetchWithRetry<T>(fn: () => Promise<T>, tries = 20): Promise<T> {
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  return fn();
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [grade, setGrade] = useState("");

  useEffect(() => {
    fetchWithRetry(getMeta).then((m) => {
      setCategories(m.categories);
      setGrades(m.grades);
    });
  }, []);

  useEffect(() => {
    fetchWithRetry(() => getProducts({ search, category, grade })).then(
      setProducts,
      () => setProducts([])
    );
  }, [search, category, grade]);

  return (
    <main className="page">
      <h1>Máy đã qua sử dụng, trạng thái rõ ràng</h1>
      <div className="filters">
        <input
          placeholder="Tìm theo tên"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Tất cả loại</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select value={grade} onChange={(e) => setGrade(e.target.value)}>
          <option value="">Tất cả grade</option>
          {grades.map((g) => (
            <option key={g.code} value={g.code}>
              {g.code} · {g.name}
            </option>
          ))}
        </select>
      </div>
      <div className="grid">
        {products.map((p) => (
          <Link key={p.id} to={`/product/${p.id}`} className="card">
            {p.image && <img src={`/seed/${p.image}`} alt={p.name} />}
            <div className="body">
              <strong>{p.name}</strong>
              <Money value={p.price} />
              <GradeBadge grade={p.grade} />
              <span className="battery">
                {p.battery !== null ? `Pin ${p.battery}%` : "Không có pin"}
              </span>
              {p.stock === 0 && <span className="soldout">Hết hàng</span>}
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
