"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

export function ProductSearchBox({
  defaultValue,
  variant = "light",
}: {
  defaultValue?: string;
  variant?: "light" | "dark";
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [hasValue, setHasValue] = useState(Boolean(defaultValue));

  function submit(value: string) {
    router.push(value ? `/?q=${encodeURIComponent(value)}` : "/");
  }

  function clear() {
    if (inputRef.current) inputRef.current.value = "";
    setHasValue(false);
    inputRef.current?.focus();
    submit("");
  }

  const isDark = variant === "dark";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit((new FormData(e.currentTarget).get("q") ?? "").toString().trim());
      }}
      className="relative w-full"
    >
      <Search
        size={16}
        className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 ${
          isDark ? "text-white/50" : "text-ink-400"
        }`}
      />
      <input
        ref={inputRef}
        name="q"
        type="search"
        defaultValue={defaultValue}
        onChange={(e) => setHasValue(e.target.value.length > 0)}
        placeholder="Cari produk..."
        className={
          isDark
            ? "w-full rounded-full border border-white/15 bg-white/10 py-2.5 pl-10 pr-9 text-sm text-white outline-none transition placeholder:text-white/50 focus:border-white/30 focus:bg-white/15"
            : "w-full rounded-full border border-ink-900/10 bg-cream-100 py-2.5 pl-10 pr-9 text-sm text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-ink-900/25 focus:bg-white"
        }
      />
      {hasValue && (
        <button
          type="button"
          onClick={clear}
          aria-label="Hapus pencarian"
          className={`absolute right-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full transition ${
            isDark ? "text-white/50 hover:bg-white/15 hover:text-white" : "text-ink-400 hover:bg-ink-900/10 hover:text-ink-700"
          }`}
        >
          <X size={13} />
        </button>
      )}
    </form>
  );
}
