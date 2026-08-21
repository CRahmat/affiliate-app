"use client";

import { useSyncExternalStore } from "react";
import { Heart } from "lucide-react";

const STORAGE_KEY = "affiliate-app:wishlist";
const listeners = new Set<() => void>();

function readWishlist(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function writeWishlist(ids: string[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // localStorage unavailable (private mode, etc.) — silently no-op
  }
  listeners.forEach((notify) => notify());
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function getServerSnapshot() {
  return false;
}

export function WishlistButton({ productId }: { productId: string }) {
  const saved = useSyncExternalStore(
    subscribe,
    () => readWishlist().includes(productId),
    getServerSnapshot
  );

  function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const current = readWishlist();
    const next = current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [...current, productId];
    writeWishlist(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={saved ? "Hapus dari wishlist" : "Simpan ke wishlist"}
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/90 text-ink-700 shadow-sm transition hover:scale-110 active:scale-95"
    >
      <Heart size={15} className={saved ? "fill-red-500 text-red-500" : ""} />
    </button>
  );
}
