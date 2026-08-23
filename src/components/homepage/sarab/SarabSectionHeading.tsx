import { ScrollReveal } from "@/components/catalog/ScrollReveal";

export function SarabSectionHeading({
  script,
  title,
  highlight,
  subtitle,
  light = false,
}: {
  script: string;
  title: string;
  highlight?: string;
  subtitle?: string;
  light?: boolean;
}) {
  return (
    <ScrollReveal className="mx-auto mb-12 max-w-xl text-center">
      <span className="font-script block text-2xl text-brand-600">{script}</span>
      <h2
        className={`font-display mt-1 text-3xl font-black leading-tight sm:text-4xl ${
          light ? "text-white" : "text-ink-950"
        }`}
      >
        {title} {highlight && <span className="text-brand-600">{highlight}</span>}
      </h2>
      <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-gradient-to-r from-brand-600 to-accent-500" />
      {subtitle && (
        <p className={`mx-auto mt-3 max-w-md text-sm leading-relaxed ${light ? "text-white/70" : "text-ink-500"}`}>
          {subtitle}
        </p>
      )}
    </ScrollReveal>
  );
}
