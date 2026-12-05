import { useEffect, useState } from "react";
import {
  getMeta,
  getProducts,
  createProduct,
  updateProduct,
  type Category,
  type Grade,
  type Product,
} from "../api";
import GradeBadge from "../components/GradeBadge";
import Money from "../components/Money";

type Draft = {
  name: string;
  category: string;
  grade: string;
  battery: number | null;
  price: number;
  stock: number;
  description: string;
  image: string | null;
};

const empty: Draft = {
  name: "",
  category: "laptop",
  grade: "A",
  battery: null,
  price: 0,
  stock: 0,
  description: "",
  image: null,
};

const IMAGES = [
  "images/macbook-air-m1.jpg",
  "images/thinkpad-t14.jpg",
  "images/dell-xps-13.jpg",
  "images/iphone-13-pro.jpg",
  "images/pixel-6.jpg",
  "images/fairphone-4.jpg",
  "images/ipad-9th-generation.jpg",
  "images/galaxy-tab-s8-ultra.jpg",
  "images/usb-c-charger-20w.jpg",
  "images/airpods-pro.jpg",
];

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [draft, setDraft] = useState<Draft>(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  const reload = () => getProducts({}).then(setProducts);

  useEffect(() => {
    getMeta().then((m) => {
      setCategories(m.categories);
      setGrades(m.grades);
    });
    reload();
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    try {
      if (editing) {
        await updateProduct(editing, draft);
        setMsg("Đã cập nhật.");
      } else {
        await createProduct(draft);
        setMsg("Đã thêm.");
      }
      setDraft(empty);
      setEditing(null);
      reload();
    } catch (err) {
      setMsg((err as Error).message);
    }
  };

  const edit = (p: Product) => {
    setEditing(p.id);
    setDraft({
      name: p.name,
      category: p.category,
      grade: p.grade,
      battery: p.battery,
      price: p.price,
      stock: p.stock,
      description: p.description,
      image: p.image,
    });
  };

  const set = (patch: Partial<Draft>) => setDraft({ ...draft, ...patch });

  return (
    <main className="page">
      <h1>Quản trị sản phẩm</h1>
      <table>
        <thead>
          <tr>
            <th>Tên</th>
            <th>Loại</th>
            <th>Grade</th>
            <th>Pin</th>
            <th>Giá</th>
            <th>Tồn</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>{p.category}</td>
              <td><GradeBadge grade={p.grade} /></td>
              <td className="mono">{p.battery !== null ? p.battery : "-"}</td>
              <td><Money value={p.price} /></td>
              <td className="mono">{p.stock}</td>
              <td>
                <button className="secondary" onClick={() => edit(p)}>
                  Sửa
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>{editing ? `Sửa ${editing}` : "Thêm sản phẩm"}</h2>
      <form className="form-grid" onSubmit={save}>
        <label>
          Tên
          <input
            value={draft.name}
            onChange={(e) => set({ name: e.target.value })}
            required
          />
        </label>
        <label>
          Loại
          <select
            value={draft.category}
            onChange={(e) => set({ category: e.target.value })}
          >
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Grade
          <select value={draft.grade} onChange={(e) => set({ grade: e.target.value })}>
            {grades.map((g) => (
              <option key={g.code} value={g.code}>
                {g.code} · {g.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Pin (%)
          <input
            type="number"
            min={0}
            max={100}
            value={draft.battery ?? ""}
            onChange={(e) =>
              set({
                battery: e.target.value === "" ? null : Number(e.target.value),
              })
            }
          />
        </label>
        <label>
          Giá (VND)
          <input
            type="number"
            min={0}
            value={draft.price}
            onChange={(e) => set({ price: Number(e.target.value) })}
            required
          />
        </label>
        <label>
          Tồn kho
          <input
            type="number"
            min={0}
            value={draft.stock}
            onChange={(e) => set({ stock: Number(e.target.value) })}
          />
        </label>
        <label>
          Mô tả
          <textarea
            value={draft.description}
            onChange={(e) => set({ description: e.target.value })}
          />
        </label>
        <label>
          Ảnh
          <select
            value={draft.image ?? ""}
            onChange={(e) => set({ image: e.target.value || null })}
          >
            <option value="">Không có ảnh</option>
            {IMAGES.map((img) => (
              <option key={img} value={img}>
                {img}
              </option>
            ))}
          </select>
        </label>
        {msg && <p>{msg}</p>}
        <button type="submit">{editing ? "Lưu" : "Thêm"}</button>
      </form>
    </main>
  );
}
