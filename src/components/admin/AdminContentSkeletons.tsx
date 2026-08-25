function Block({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-ink-900/6 ${className}`} />;
}

function StatCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex flex-col gap-4 rounded-2xl border border-ink-900/8 bg-white p-5">
          <div className="flex items-center gap-3">
            <Block className="h-10 w-10 rounded-xl" />
            <Block className="h-3 w-20" />
          </div>
          <div className="flex items-end justify-between gap-2">
            <Block className="h-8 w-16" />
            <Block className="h-3 w-14" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Baris tabel ringkas ala "Produk Terbaru"/"Organisasi Terbaru" di dashboard — header kolom
 * kecil + baris dengan ikon/avatar di kolom pertama, dipakai di dalam kartu, bukan tabel penuh
 * (tanpa search/length/pagination karena versi dashboard memang statis top-N). */
function MiniTableRows({ rows = 4, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="mt-2 overflow-hidden rounded-xl border border-ink-900/8">
      <div className="flex items-center gap-4 border-b border-ink-900/8 bg-ink-900/2 px-4 py-2.5">
        {Array.from({ length: columns }).map((_, i) => (
          <Block key={i} className={`h-2.5 ${i === 0 ? "flex-1" : "w-16"}`} />
        ))}
      </div>
      <div className="flex flex-col divide-y divide-ink-900/8">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-3">
            <Block className="h-9 w-9 shrink-0 rounded-lg" />
            <Block className="h-3.5 flex-1" />
            {Array.from({ length: Math.max(columns - 1, 0) }).map((_, j) => (
              <Block key={j} className="h-3.5 w-16" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardContentSkeleton() {
  return (
    <div>
      <div className="mb-6 flex flex-col gap-2">
        <Block className="h-7 w-40" />
        <Block className="h-3 w-64" />
      </div>
      <StatCardsSkeleton />
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-ink-900/8 bg-white p-5 lg:col-span-2">
          <Block className="h-4 w-32" />
          <Block className="mt-1 h-3 w-24" />
          <Block className="mt-4 h-52 w-full" />
        </div>
        <div className="rounded-2xl border border-ink-900/8 bg-white p-5">
          <Block className="h-4 w-32" />
          <Block className="mt-1 h-3 w-24" />
          <Block className="mt-4 h-52 w-full" />
        </div>
      </div>
      <div className="mt-6 overflow-hidden rounded-2xl border border-ink-900/8 bg-white">
        <div className="flex items-center justify-between border-b border-ink-900/8 px-5 py-4">
          <Block className="h-4 w-32" />
          <Block className="h-3 w-20" />
        </div>
        <div className="p-4">
          <MiniTableRows rows={5} columns={4} />
        </div>
      </div>
    </div>
  );
}

type TableControlsStyle = "search" | "reorder";
type AvatarShape = "circle" | "square" | "none";

export function TableContentSkeleton({
  rows = 6,
  columns = 4,
  controls = "search",
  avatar = "square",
  header = true,
}: {
  rows?: number;
  columns?: number;
  controls?: TableControlsStyle;
  avatar?: AvatarShape;
  /** Matikan kalau pemanggil sudah menggambar header judul+tombolnya sendiri (mis. halaman
   * Produk yang butuh sisipkan kotak pencarian bebas di antara header dan tabel). */
  header?: boolean;
}) {
  return (
    <div>
      {header && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Block className="h-7 w-40" />
            <Block className="h-3 w-56" />
          </div>
          <Block className="h-10 w-36 shrink-0 rounded-xl" />
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
        {controls === "search" ? (
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink-900/8 p-4">
            <Block className="h-8 w-32 rounded-lg" />
            <Block className="h-9 w-60 rounded-full" />
          </div>
        ) : (
          <div className="flex items-center justify-between gap-4 border-b border-ink-900/8 px-4 py-3">
            <Block className="h-3 w-48" />
            <Block className="h-3 w-16" />
          </div>
        )}

        {controls === "search" && (
          <div className="flex items-center gap-4 border-b border-ink-900/8 px-4 py-3">
            {Array.from({ length: columns }).map((_, i) => (
              <Block key={i} className={`h-3 ${i === 0 ? "flex-1" : "w-20"}`} />
            ))}
            <Block className="h-3 w-24" />
          </div>
        )}

        <div className="flex flex-col divide-y divide-ink-900/8">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-4">
              {avatar !== "none" && (
                <Block className={`h-9 w-9 shrink-0 ${avatar === "circle" ? "rounded-full" : "rounded-lg"}`} />
              )}
              <Block className="h-4 flex-1" />
              {Array.from({ length: Math.max(columns - 1, 0) }).map((_, j) => (
                <Block key={j} className="h-4 w-20" />
              ))}
              <div className="flex shrink-0 items-center gap-2">
                <Block className="h-8 w-16 rounded-lg" />
                <Block className="h-8 w-16 rounded-lg" />
              </div>
            </div>
          ))}
        </div>

        {controls === "search" ? (
          <div className="flex items-center justify-between gap-4 border-t border-ink-900/8 p-4">
            <Block className="h-3 w-40" />
            <div className="flex items-center gap-1.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Block key={i} className="h-7 w-7 rounded-lg" />
              ))}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-4 border-t border-ink-900/8 p-4">
            <div className="flex items-center gap-3">
              <Block className="h-3 w-28" />
              <Block className="h-6 w-14 rounded-lg" />
            </div>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Block key={i} className="h-7 w-7 rounded-lg" />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** Kotak filter tenant (`CrossTenantFilterBar`) yang tampil di atas tabel cross-tenant
 * (platform/products, platforms, users, pages) — dropdown tunggal, bukan pencarian teks. */
export function TenantFilterSkeleton() {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <Block className="h-9 w-48 rounded-xl" />
    </div>
  );
}

/** Kotak pencarian bebas (`ProductSearchBox`) yang dipakai ProductsManager di atas
 * ProductTable — terpisah dari search bawaan DataTables, jadi bukan bagian dari
 * TableContentSkeleton. */
export function FreeSearchBoxSkeleton() {
  return (
    <div className="mb-4">
      <Block className="h-10 w-full max-w-xs rounded-xl" />
    </div>
  );
}

/** Grid kartu ala Tema/Komponen (`ThemeTable`/`ComponentTable`) — pencarian + chip filter di
 * atas, lalu grid kartu (thumbnail + label) di dalam kotak status-bar+pagination yang sama
 * dengan tabel drag-reorder lain. */
export function CardGridContentSkeleton({
  cards = 8,
  filters = 3,
  extraButton = false,
}: {
  cards?: number;
  filters?: number;
  extraButton?: boolean;
}) {
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Block className="h-7 w-40" />
          <Block className="h-3 w-72" />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {extraButton && <Block className="h-10 w-40 rounded-xl" />}
          <Block className="h-10 w-40 rounded-xl" />
        </div>
      </div>

      <div className="relative mb-4 max-w-sm">
        <Block className="h-10 w-full rounded-xl" />
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        {Array.from({ length: filters }).map((_, i) => (
          <Block key={i} className="h-6 w-16 rounded-full" />
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
        <div className="flex items-center justify-between gap-4 border-b border-ink-900/8 px-4 py-3">
          <Block className="h-3 w-48" />
          <Block className="h-3 w-16" />
        </div>

        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: cards }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-xl border border-ink-900/8">
              <Block className="h-32 w-full rounded-none" />
              <div className="flex items-center justify-between gap-2 p-3">
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <Block className="h-3.5 w-2/3" />
                  <Block className="h-2.5 w-1/3" />
                </div>
                <Block className="h-6 w-6 shrink-0 rounded-lg" />
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-ink-900/8 p-4">
          <Block className="h-3 w-32" />
          <div className="flex items-center gap-1.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Block key={i} className="h-7 w-7 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Editor blok/section vertikal ala `PageBuilder`/`ThemeBlockBuilder` — bukan sidebar+canvas,
 * tapi tumpukan kartu satu kolom (masing-masing punya header bar drag-handle+label+chevron).
 * `grouped` mengaktifkan 3 kelompok berlabel (Header/Section/Footer) seperti di ThemeBlockBuilder;
 * kalau tidak, tampil daftar datar seperti di PageBuilder. */
export function BuilderContentSkeleton({
  sections = 3,
  grouped = false,
}: {
  sections?: number;
  grouped?: boolean;
}) {
  const card = (key: string | number) => (
    <div key={key} className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
      <div className="flex items-center gap-2.5 border-b border-ink-900/8 px-4 py-3">
        <Block className="h-4 w-4 shrink-0 rounded" />
        <Block className="h-6 w-24 rounded-full" />
        <div className="flex-1" />
        <Block className="h-6 w-6 shrink-0 rounded" />
      </div>
      <div className="flex flex-col gap-3 p-5">
        <Block className="h-9 w-full" />
        <Block className="h-9 w-2/3" />
        <Block className="h-20 w-full" />
      </div>
    </div>
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Block className="h-3 w-32" />
          <Block className="mt-1 h-7 w-64" />
          <Block className="h-3 w-72" />
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          <Block className="h-10 w-28 rounded-xl" />
          <Block className="h-10 w-36 rounded-xl" />
        </div>
      </div>

      {grouped ? (
        <div className="flex flex-col gap-8">
          <div>
            <Block className="mb-3 h-3 w-16" />
            {card("header")}
          </div>
          <div className="flex flex-col gap-4">
            <Block className="h-3 w-16" />
            {Array.from({ length: sections }).map((_, i) => card(i))}
          </div>
          <div>
            <Block className="mb-3 h-3 w-16" />
            {card("footer")}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">{Array.from({ length: sections }).map((_, i) => card(i))}</div>
      )}
    </div>
  );
}

export function FormContentSkeleton({ header = true }: { header?: boolean } = {}) {
  return (
    <div>
      {header && (
        <div className="mb-6 flex flex-col gap-2">
          <Block className="h-7 w-48" />
          <Block className="h-3 w-64" />
        </div>
      )}
      <div className="max-w-2xl rounded-2xl border border-ink-900/8 bg-white p-6">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Block className="h-3 w-20" />
            <Block className="h-10 w-full" />
          </div>
          <div className="flex flex-col gap-2">
            <Block className="h-3 w-16" />
            <Block className="h-10 w-full" />
          </div>
          <div className="flex flex-col gap-2">
            <Block className="h-3 w-28" />
            <Block className="h-20 w-full" />
          </div>
          <div className="flex flex-col gap-2">
            <Block className="h-3 w-32" />
            <Block className="h-20 w-full" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Block className="h-3 w-32" />
              <Block className="h-10 w-full" />
            </div>
            <div className="flex flex-col gap-2">
              <Block className="h-3 w-28" />
              <Block className="h-10 w-full" />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Block className="h-3 w-24" />
            <Block className="h-10 w-full" />
          </div>
          <Block className="mt-2 h-10 w-36 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function AnalyticsContentSkeleton() {
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Block className="h-7 w-40" />
          <Block className="h-3 w-72" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Block key={i} className="h-8 w-16 rounded-full" />
          ))}
        </div>
      </div>

      <StatCardsSkeleton />

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-ink-900/8 bg-white p-5 lg:col-span-2">
          <Block className="h-4 w-28" />
          <Block className="mt-1 h-3 w-56" />
          <Block className="mt-4 h-52 w-full" />
        </div>
        <div className="rounded-2xl border border-ink-900/8 bg-white p-5">
          <Block className="h-4 w-24" />
          <Block className="mt-1 h-3 w-32" />
          <Block className="mt-4 h-52 w-full" />
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-ink-900/8 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-2">
            <Block className="h-4 w-32" />
            <Block className="h-3 w-64" />
          </div>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: 3 }).map((_, i) => (
              <Block key={i} className="h-7 w-16 rounded-lg" />
            ))}
          </div>
        </div>
        <Block className="h-48 w-full" />
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-ink-900/8 bg-white">
        <div className="border-b border-ink-900/8 px-5 py-4">
          <Block className="h-4 w-36" />
          <Block className="mt-1 h-3 w-64" />
        </div>
        <div className="p-4">
          <MiniTableRows rows={5} columns={5} />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-ink-900/8 bg-white p-5">
            <Block className="h-4 w-24" />
            <Block className="mt-1 h-3 w-32" />
            <div className="mt-4 flex flex-col gap-2.5">
              {Array.from({ length: 5 }).map((_, j) => (
                <Block key={j} className="h-3.5 w-full" />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink-900/8 bg-white px-5 py-4">
        <div className="flex flex-col gap-2">
          <Block className="h-3.5 w-32" />
          <Block className="h-3 w-64" />
        </div>
        <Block className="h-9 w-32 rounded-xl" />
      </div>
    </div>
  );
}

export function CardStackContentSkeleton({ cards = 3 }: { cards?: number }) {
  return (
    <div className="flex flex-col gap-6">
      <Block className="h-3 w-40" />
      {Array.from({ length: cards }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-ink-900/8 bg-white p-6">
          <Block className="mb-4 h-5 w-32" />
          <div className="flex flex-col gap-3">
            <Block className="h-10 w-full" />
            <Block className="h-10 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
