export type Category = { slug: string; name: string };
export type Grade = { code: string; name: string };

export type Product = {
  id: string;
  name: string;
  category: string;
  grade: string;
  battery: number | null;
  price: number;
  stock: number;
  description: string;
  image: string | null;
};

export type OrderItem = {
  product_id: string;
  name: string;
  qty: number;
  unit_price: number;
};

export type Order = {
  code: string;
  customer: { name: string; phone: string; email: string; address: string };
  shipping: number;
  total: number;
  status: string;
  created: string;
  items: OrderItem[];
};

async function req<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail ?? `Lỗi ${res.status}`);
  }
  return res.json();
}

export const getMeta = () => req<{ categories: Category[]; grades: Grade[] }>("/api/meta");

export const getProducts = (params: { search?: string; category?: string; grade?: string }) => {
  const q = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v) as [string, string][]
  );
  return req<Product[]>(`/api/products?${q}`);
};

export const getProduct = (id: string) => req<Product>(`/api/products/${id}`);

export const createProduct = (p: Omit<Product, "id">) =>
  req<{ id: string }>("/api/products", {
    method: "POST",
    body: JSON.stringify(p),
  });

export const updateProduct = (id: string, p: Omit<Product, "id">) =>
  req<{ id: string }>(`/api/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(p),
  });

export const placeOrder = (o: {
  name: string;
  phone: string;
  email: string;
  address: string;
  items: { product_id: string; qty: number }[];
}) =>
  req<{ code: string; total: number }>("/api/orders", {
    method: "POST",
    body: JSON.stringify(o),
  });

export const getOrders = () => req<Order[]>("/api/orders");

export const getOrder = (code: string) => req<Order>(`/api/orders/${code}`);
