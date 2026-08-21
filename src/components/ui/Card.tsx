import type { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5 ${className}`}>
      {children}
    </div>
  );
}
