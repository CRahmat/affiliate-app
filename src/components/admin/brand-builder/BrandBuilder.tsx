"use client";

import { useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Eye, Pencil } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { BlockEditorCard } from "@/components/admin/brand-builder/BlockEditorCard";
import type { PickableProduct } from "@/components/admin/brand-builder/ProductPicker";
import { saveBrandBlocksAction } from "@/app/admin/(dashboard)/pages/actions";
import { renderBrandBlock } from "@/components/brand/blocks";
import type { BrandBlockRenderContext } from "@/components/brand/blocks/types";
import { newBrandContentBlock, type ThemeBlock, type BrandContentBlock } from "@/lib/brandBlocks";

/** Merge struktur Theme (fixed, tidak bisa diubah admin tenant) dengan konten Brand yang sudah
 * ada — section Theme yang belum diisi tenant dapat data kosong, section lama yang idnya sudah
 * tidak ada di Theme otomatis hilang (tidak dirender/disimpan lagi). */
function mergeContentWithTheme(themeBlocks: ThemeBlock[], contentBlocks: BrandContentBlock[]): BrandContentBlock[] {
  const byId = new Map(contentBlocks.map((c) => [c.id, c]));
  return themeBlocks.map((tb) => byId.get(tb.id) ?? newBrandContentBlock(tb.type, tb.id));
}

export function BrandBuilder({
  brandId,
  brandName,
  brandSlug,
  themeBlocks,
  initialContentBlocks,
  products,
  backHref = "/admin/pages",
  backLabel = "Kembali ke Page",
  heading,
  description = "Isi wording dan gambar untuk tiap section. Struktur, varian, warna, dan tipografi mengikuti tema yang dipakai halaman ini.",
  headerSlot,
  previewContext,
  saveAction = saveBrandBlocksAction,
  theme = "tenant",
}: {
  brandId: string;
  brandName: string;
  brandSlug?: string;
  themeBlocks: ThemeBlock[];
  initialContentBlocks: BrandContentBlock[];
  products: PickableProduct[];
  backHref?: string;
  backLabel?: string;
  heading?: string;
  description?: string;
  headerSlot?: ReactNode;
  previewContext?: BrandBlockRenderContext;
  saveAction?: (brandId: string, blocksJson: string) => Promise<{ error?: string; success?: boolean }>;
  theme?: "tenant" | "platform";
}) {
  const buttonVariant = theme === "platform" ? "platform" : "primary";
  const successClass = theme === "platform" ? "bg-indigo-50 text-indigo-700" : "bg-brand-50 text-brand-700";
  const [blocks, setBlocks] = useState<BrandContentBlock[]>(() =>
    mergeContentWithTheme(themeBlocks, initialContentBlocks)
  );
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [mode, setMode] = useState<"edit" | "preview">("edit");

  function updateBlockData(id: string, data: BrandContentBlock["data"]) {
    setBlocks((prev) => prev.map((b) => (b.id === id ? ({ ...b, data } as BrandContentBlock) : b)));
  }

  function handleSave() {
    setMessage(null);
    startTransition(async () => {
      const result = await saveAction(brandId, JSON.stringify(blocks));
      if (result.error) {
        setMessage({ type: "error", text: result.error });
      } else {
        setMessage({ type: "success", text: "Perubahan tersimpan." });
      }
    });
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href={backHref}
            className="flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900"
          >
            <ArrowLeft size={14} /> {backLabel}
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-ink-900">{heading ?? `Landing Page — ${brandName}`}</h1>
          <p className="text-sm text-ink-500">{description}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          {previewContext && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => setMode((m) => (m === "edit" ? "preview" : "edit"))}
            >
              {mode === "edit" ? (
                <>
                  <Eye size={14} /> Preview
                </>
              ) : (
                <>
                  <Pencil size={14} /> Edit
                </>
              )}
            </Button>
          )}
          {brandSlug && (
            <Link
              href={`/merk/${brandSlug}`}
              target="_blank"
              className="flex items-center gap-1.5 rounded-xl border border-ink-900/10 px-3 py-2 text-sm font-medium text-ink-600 hover:bg-ink-900/5"
            >
              <ExternalLink size={14} /> Lihat Page
            </Link>
          )}
          <Button type="button" variant={buttonVariant} onClick={handleSave} disabled={isPending}>
            {isPending ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </div>
      </div>

      {headerSlot}

      {message && (
        <p
          className={`mb-4 rounded-lg px-3 py-2 text-sm ${
            message.type === "success" ? successClass : "bg-red-50 text-red-600"
          }`}
          role={message.type === "error" ? "alert" : "status"}
        >
          {message.text}
        </p>
      )}

      {blocks.length === 0 && (
        <div className="mb-4 rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-ink-500">
          Tema untuk halaman ini belum punya section. Minta platform admin menyusun section di tema
          terlebih dahulu.
        </div>
      )}

      {mode === "preview" && previewContext ? (
        <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
          {themeBlocks.map((themeBlock) => {
            const contentBlock = blocks.find((b) => b.id === themeBlock.id);
            if (!contentBlock) return null;
            return <div key={themeBlock.id}>{renderBrandBlock(themeBlock, contentBlock, previewContext)}</div>;
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {blocks.map((block) => (
            <BlockEditorCard
              key={block.id}
              block={block}
              onChange={(data) => updateBlockData(block.id, data)}
              products={products}
            />
          ))}
        </div>
      )}
    </div>
  );
}
