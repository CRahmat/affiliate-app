export function SarabMarquee({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  const track = [...items, ...items];

  return (
    <div className="overflow-hidden bg-ink-950 py-3">
      <div className="flex w-max animate-[marquee-scroll_28s_linear_infinite] gap-10">
        {track.map((item, i) => (
          <span key={i} className="flex items-center gap-2 whitespace-nowrap text-sm font-semibold text-white/80">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-500" /> {item}
          </span>
        ))}
      </div>
    </div>
  );
}
