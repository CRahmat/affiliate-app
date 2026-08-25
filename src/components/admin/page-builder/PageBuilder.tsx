"use client";

import { useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { BlockEditorCard, type CustomComponentFieldSource } from "@/components/admin/page-builder/BlockEditorCard";
import type { PickableProduct } from "@/components/admin/page-builder/ProductPicker";
import { savePageBlocksAction } from "@/app/admin/(dashboard)/pages/actions";
import { parseFieldSchema } from "@/lib/customComponentFields";
import {
  newPageContentBlock,
  newCustomPageContentBlock,
  type ThemeBlock,
  type ThemeBlockType,
  type PageContentBlock,
} from "@/lib/pageBlocks";

/** Merge struktur Theme (fixed, tidak bisa diubah admin tenant) dengan konten Page yang sudah
 * ada — section Theme yang belum diisi tenant dapat data kosong, section lama yang idnya sudah
 * tidak ada di Theme otomatis hilang (tidak dirender/disimpan lagi). Header dikecualikan — dia
 * cuma pilihan komponen di level Theme, tanpa wording yang diisi admin tenant. Section "custom"
 * butuh `fieldSchema` komponen yang direferensikan buat tahu field kosong apa yang harus diisi. */
function mergeContentWithTheme(
  themeBlocks: ThemeBlock[],
  contentBlocks: PageContentBlock[],
  customComponents: CustomComponentFieldSource[]
): PageContentBlock[] {
  const byId = new Map(contentBlocks.map((c) => [c.id, c]));
  return themeBlocks
    .filter((tb): tb is ThemeBlock & { type: Exclude<ThemeBlockType, "header"> } => tb.type !== "header")
    .map((tb) => {
      const existing = byId.get(tb.id);
      if (existing) return existing;
      if (tb.type === "custom") {
        const component = customComponents.find((c) => c.id === tb.componentId);
        const fieldKeys = parseFieldSchema(component?.fieldSchema).map((f) => f.key);
        return newCustomPageContentBlock(tb.id, tb.componentId ?? "", fieldKeys);
      }
      return newPageContentBlock(tb.type, tb.id);
    });
}

export function PageBuilder({
  pageId,
  pageName,
  pageSlug,
  themeBlocks,
  initialContentBlocks,
  products,
  customComponents = [],
  backHref = "/admin/pages",
  backLabel = "Kembali ke Page",
  heading,
  description = "Isi wording dan gambar untuk tiap section. Struktur, varian, warna, dan tipografi mengikuti tema yang dipakai halaman ini.",
  headerSlot,
  saveAction = savePageBlocksAction,
  theme = "tenant",
}: {
  pageId: string;
  pageName: string;
  pageSlug?: string;
  themeBlocks: ThemeBlock[];
  initialContentBlocks: PageContentBlock[];
  products: PickableProduct[];
  customComponents?: CustomComponentFieldSource[];
  backHref?: string;
  backLabel?: string;
  heading?: string;
  description?: string;
  headerSlot?: ReactNode;
  saveAction?: (pageId: string, blocksJson: string) => Promise<{ error?: string; success?: boolean }>;
  theme?: "tenant" | "platform";
}) {
  const buttonVariant = theme === "platform" ? "platform" : "primary";
  const successClass = theme === "platform" ? "bg-indigo-50 text-indigo-700" : "bg-brand-50 text-brand-700";
  const [blocks, setBlocks] = useState<PageContentBlock[]>(() =>
    mergeContentWithTheme(themeBlocks, initialContentBlocks, customComponents)
  );
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  function updateBlockData(id: string, data: PageContentBlock["data"]) {
    setBlocks((prev) => prev.map((b) => (b.id === id ? ({ ...b, data } as PageContentBlock) : b)));
  }

  function handleSave() {
    setMessage(null);
    startTransition(async () => {
      const result = await saveAction(pageId, JSON.stringify(blocks));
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
          <h1 className="mt-1 text-2xl font-bold text-ink-900">{heading ?? `Landing Page — ${pageName}`}</h1>
          <p className="text-sm text-ink-500">{description}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          {pageSlug && (
            <Link
              href={`/halaman/${pageSlug}`}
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

      <div className="flex flex-col gap-4">
        {blocks.map((block) => (
          <BlockEditorCard
            key={block.id}
            block={block}
            onChange={(data) => updateBlockData(block.id, data)}
            products={products}
            customComponents={customComponents}
          />
        ))}
      </div>
    </div>
  );
}
