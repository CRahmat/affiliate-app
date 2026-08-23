import { Menu } from "lucide-react";

export function HeaderMinimal({ siteName, accent }: { siteName: string; accent: string }) {
  return (
    <header className="border-b border-ink-900/10 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
        <span className="text-base font-bold tracking-tight text-ink-950">{siteName}</span>
        <span
          className="flex h-8 w-8 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${accent}1A` }}
        >
          <Menu size={16} style={{ color: accent }} />
        </span>
      </div>
    </header>
  );
}
