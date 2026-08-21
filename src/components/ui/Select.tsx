import type { SelectHTMLAttributes } from "react";

export function Select({ className = "", ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`w-full rounded-xl border border-ink-900/10 bg-white px-4 py-2.5 text-[12px] text-ink-900 shadow-sm shadow-ink-900/[0.02] outline-none transition hover:border-ink-900/15 focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    />
  );
}
