import type { ReactNode } from "react";

interface EyebrowProps {
  children: ReactNode;
  tone?: "rose" | "ink";
  className?: string;
}

export default function Eyebrow({ children, tone = "rose", className = "" }: EyebrowProps) {
  const color = tone === "rose" ? "text-rose" : "text-ink";
  return (
    <p className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${color} ${className}`}>{children}</p>
  );
}
