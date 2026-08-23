export const metadata = { title: "Toko Tidak Aktif" };

export default function SubscriptionLockedPage() {
  return (
    <div className="storefront-theme flex min-h-screen flex-col items-center justify-center gap-4 bg-cream-50 px-6 text-center">
      <h1 className="text-2xl font-bold text-ink-900">Toko ini sedang tidak aktif</h1>
      <p className="max-w-sm text-sm text-ink-500">
        Langganan toko ini sudah berakhir atau dinonaktifkan sementara. Hubungi pemilik toko untuk
        info lebih lanjut.
      </p>
    </div>
  );
}
