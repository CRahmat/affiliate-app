import type { ReactNode } from "react";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";

export function HomeSectionHeading({
  eyebrow,
  title,
  subtitle,
  action,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  align?: "left" | "center";
}) {
  if (align === "center") {
    return (
      <ScrollReveal className="mb-10 mx-auto max-w-xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-500">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink-950 sm:text-3xl">{title}</h2>
        {subtitle && <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">{subtitle}</p>}
        {action && <div className="mt-4 flex justify-center">{action}</div>}
      </ScrollReveal>
    );
  }

  return (
    <ScrollReveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-500">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink-950 sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-2 max-w-md text-sm text-ink-500">{subtitle}</p>}
      </div>
      {action}
    </ScrollReveal>
  );
}
