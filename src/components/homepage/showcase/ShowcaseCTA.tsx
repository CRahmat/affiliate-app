import Image from "next/image";
import Link from "next/link";

export function ShowcaseCTA({ tagline, imageUrl }: { tagline: string; imageUrl: string | null }) {
  return (
    <section className="px-4 pb-4 sm:px-6">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-ink-950">
        {imageUrl && (
          <Image src={imageUrl} alt="" fill className="object-cover opacity-30" sizes="100vw" />
        )}
        <div className="relative flex flex-col items-center px-6 py-16 text-center sm:px-12 sm:py-20">
          <h2 className="max-w-lg text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
            {tagline}
          </h2>
          <Link
            href="/"
            className="mt-7 inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink-950 shadow-sm transition hover:bg-cream-100"
          >
            Belanja Sekarang
          </Link>
        </div>
      </div>
    </section>
  );
}
