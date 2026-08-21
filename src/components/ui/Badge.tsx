import type { ReactNode } from "react";

type Tone = "brand" | "accent" | "neutral" | "red";

const toneClass: Record<Tone, string> = {
  brand: "bg-brand-100 text-brand-700",
  accent: "bg-accent-100 text-accent-600",
  neutral: "bg-ink-900/5 text-ink-700",
  red: "bg-red-50 text-red-600",
};

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${toneClass[tone]}`}>
      {children}
    </span>
  );
}
