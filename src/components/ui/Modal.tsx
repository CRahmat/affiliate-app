"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

const maxWidthClass = {
  md: "max-w-lg",
  lg: "max-w-xl",
  xl: "max-w-5xl",
  full: "max-w-[1600px] w-[96vw]",
};

export function Modal({
  open,
  onClose,
  title,
  description,
  size = "md",
  bodyClassName,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: "md" | "lg" | "xl" | "full";
  bodyClassName?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 py-8 sm:items-center">
      <div className="fixed inset-0 bg-ink-950/50 backdrop-blur-[2px]" onClick={onClose} aria-hidden />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={`relative w-full ${maxWidthClass[size]} overflow-hidden rounded-2xl bg-white shadow-2xl shadow-ink-900/20 ring-1 ring-ink-900/5`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink-900/8 px-6 py-4">
          <div>
            <h2 id="modal-title" className="text-lg font-bold text-ink-900">
              {title}
            </h2>
            {description && <p className="mt-0.5 text-sm text-ink-500">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-900/5 hover:text-ink-900"
            aria-label="Tutup"
          >
            <X size={18} />
          </button>
        </div>

        <div className={bodyClassName ?? "max-h-[75vh] overflow-y-auto px-6 py-5"}>{children}</div>
      </div>
    </div>
  );
}
