export function money(n: number): string {
  return new Intl.NumberFormat("vi-VN").format(n) + " ₫";
}

export default function Money({ value }: { value: number }) {
  return <span className="price">{money(value)}</span>;
}
