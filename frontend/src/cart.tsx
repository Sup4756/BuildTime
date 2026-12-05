import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Product } from "./api";

export type CartItem = {
  product: Product;
  qty: number;
};

type Cart = {
  items: CartItem[];
  add: (p: Product, qty: number) => boolean;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  count: number;
  subtotal: number;
};

const Ctx = createContext<Cart | null>(null);
const KEY = "take-ownership-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const add = (p: Product, qty: number) => {
    const n = Math.floor(qty);
    if (!Number.isFinite(n) || n < 1 || n > p.stock) return false;
    setItems((prev) => {
      const found = prev.find((i) => i.product.id === p.id);
      if (found) {
        return prev.map((i) =>
          i.product.id === p.id
            ? { ...i, qty: Math.min(i.qty + n, p.stock) }
            : i
        );
      }
      return [...prev, { product: p, qty: n }];
    });
    return true;
  };

  const setQty = (id: string, qty: number) => {
    const item = items.find((i) => i.product.id === id);
    if (!item) return;
    const n = Math.floor(qty);
    if (!Number.isFinite(n) || n < 1) {
      setItems((prev) =>
        prev.map((i) => (i.product.id === id ? { ...i, qty: 1 } : i))
      );
      return;
    }
    const capped = Math.min(n, item.product.stock);
    setItems((prev) =>
      prev.map((i) => (i.product.id === id ? { ...i, qty: capped } : i))
    );
  };

  const remove = (id: string) =>
    setItems((prev) => prev.filter((i) => i.product.id !== id));

  const clear = () => setItems([]);

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.product.price * i.qty, 0);

  return (
    <Ctx.Provider value={{ items, add, setQty, remove, clear, count, subtotal }}>
      {children}
    </Ctx.Provider>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside provider");
  return c;
}
