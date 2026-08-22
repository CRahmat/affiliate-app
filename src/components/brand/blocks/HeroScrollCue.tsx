"use client";

import type { MouseEvent } from "react";
import { ChevronDown } from "lucide-react";

export function HeroScrollCue({ color }: { color: string }) {
  function scrollToNext(e: MouseEvent<HTMLButtonElement>) {
    const section = e.currentTarget.closest("section");
    section?.nextElementSibling?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <button
      type="button"
      onClick={scrollToNext}
      aria-label="Gulir ke bagian berikutnya"
      className="relative flex w-full justify-center pb-6 transition-opacity hover:opacity-80"
      style={{ animation: "scroll-cue 2s ease-in-out infinite" }}
    >
      <ChevronDown size={20} style={{ color, opacity: 0.6 }} />
    </button>
  );
}
