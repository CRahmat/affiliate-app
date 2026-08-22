import Link from "next/link";

export function SiteHeader({ siteName }: { siteName: string }) {
  return (
    <header className="border-b border-ink-900/8 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/merk" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-950 text-sm font-black text-white">
            {siteName.charAt(0)}
          </span>
          <span className="text-lg font-extrabold tracking-tight text-ink-950">{siteName}</span>
        </Link>
      </div>
    </header>
  );
}
