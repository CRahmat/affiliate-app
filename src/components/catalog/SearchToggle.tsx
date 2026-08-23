"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Search, X } from "lucide-react";

export function SearchToggle({ className = "" }: { className?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = value.trim();
    if (!q) return;
    router.push(`/produk?q=${encodeURIComponent(q)}`);
    setOpen(false);
  }

  if (open) {
    return (
      <form onSubmit={handleSubmit} className={`flex items-center gap-1 ${className}`}>
        <input
          type="search"
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Cari produk..."
          className="w-32 min-w-0 bg-transparent text-sm text-ink-900 outline-none placeholder:text-ink-400 sm:w-44"
        />
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Tutup pencarian"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-500 transition hover:bg-ink-900/5 hover:text-ink-900"
        >
          <X size={14} />
        </button>
      </form>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label="Cari produk"
      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-700 transition hover:bg-ink-900/5 hover:text-ink-950 ${className}`}
    >
      <Search size={15} />
    </button>
  );
}
