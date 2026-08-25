export function BlobBackdrop({ color }: { color: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div
        className="absolute -left-16 -top-20 h-72 w-72 rounded-full opacity-30 blur-3xl animate-[blob-float_9s_ease-in-out_infinite]"
        style={{ backgroundColor: color }}
      />
      <div
        className="absolute -bottom-24 -right-10 h-80 w-80 rounded-full opacity-20 blur-3xl animate-[blob-float_11s_ease-in-out_infinite_1.5s]"
        style={{ backgroundColor: color }}
      />
    </div>
  );
}
