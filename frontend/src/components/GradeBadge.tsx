const COLORS: Record<string, { bg: string; fg: string; label: string }> = {
  A: { bg: "#06D6A0", fg: "#073B4C", label: "A · Như mới" },
  B: { bg: "#FFC145", fg: "#073B4C", label: "B · Trầy nhẹ" },
  C: { bg: "#118AB2", fg: "#FFFFFF", label: "C · Trầy rõ" },
  Parts: { bg: "#EF476F", fg: "#FFFFFF", label: "Parts · Lấy linh kiện" },
};

export default function GradeBadge({ grade }: { grade: string }) {
  const c = COLORS[grade] ?? COLORS.C;
  return (
    <span className="badge" style={{ background: c.bg, color: c.fg }}>
      {c.label}
    </span>
  );
}
