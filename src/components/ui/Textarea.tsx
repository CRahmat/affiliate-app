import type { TextareaHTMLAttributes } from "react";

export function Textarea({ className = "", ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`min-h-24 w-full resize-y rounded-xl border border-ink-900/10 bg-white px-4 py-2.5 text-[12px] text-ink-900 shadow-sm shadow-ink-900/[0.02] outline-none transition placeholder:text-ink-400 hover:border-ink-900/15 focus:border-brand-400 focus:ring-2 focus:ring-brand-100 ${className}`}
    />
  );
}
