"use client";

import { useState } from "react";
import { GripVertical, ChevronDown, ChevronUp, Plus, X } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { RepeatableTextList } from "@/components/admin/RepeatableTextList";
import { ProductPicker, type PickableProduct } from "@/components/admin/page-builder/ProductPicker";
import { CustomBlockFields } from "@/components/admin/page-builder/CustomBlockFields";
import { blockTypeLabel, type PageContentBlock } from "@/lib/pageBlocks";

export type CustomComponentFieldSource = {
  id: string;
  name: string;
  fieldSchema: unknown;
  htmlTemplate: string | null;
  cssSource: string | null;
};

/** Editor konten section untuk admin tenant — hanya wording/gambar/produk. Variant, warna, dan
 * tipografi section ditentukan di level Theme (lihat ThemeBlockEditorCard), tidak bisa diubah di sini. */
export function BlockEditorCard({
  block,
  onChange,
  products,
  customComponents = [],
  dragHandleProps,
  isDragging,
}: {
  block: PageContentBlock;
  onChange: (data: PageContentBlock["data"]) => void;
  products: PickableProduct[];
  customComponents?: CustomComponentFieldSource[];
  dragHandleProps?: React.HTMLAttributes<HTMLButtonElement>;
  isDragging?: boolean;
}) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div
      className={`rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5 ${
        isDragging ? "z-10 shadow-lg" : ""
      }`}
    >
      <div className="flex items-center gap-2.5 border-b border-ink-900/8 px-4 py-3">
        {dragHandleProps && (
          <button
            type="button"
            {...dragHandleProps}
            className="cursor-grab touch-none rounded p-1.5 text-ink-400 hover:bg-ink-900/5 active:cursor-grabbing"
            aria-label="Seret untuk atur urutan blok"
          >
            <GripVertical size={16} />
          </button>
        )}
        <span className="rounded-full bg-canvas-50 px-2.5 py-1 text-xs font-semibold text-ink-700">
          {blockTypeLabel(block.type)}
        </span>
        <div className="flex-1" />
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="rounded-lg p-1.5 text-ink-500 hover:bg-ink-900/5"
          aria-label={collapsed ? "Buka blok" : "Tutup blok"}
        >
          {collapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
        </button>
      </div>

      {!collapsed && (
        <div className="flex flex-col gap-4 p-4">
          <BlockFields block={block} onChange={onChange} products={products} customComponents={customComponents} />
        </div>
      )}
    </div>
  );
}

function BlockFields({
  block,
  onChange,
  products,
  customComponents,
}: {
  block: PageContentBlock;
  onChange: (data: PageContentBlock["data"]) => void;
  products: PickableProduct[];
  customComponents: CustomComponentFieldSource[];
}) {
  if (block.type === "custom") {
    const component = customComponents.find((c) => c.id === block.componentId);
    return (
      <CustomBlockFields
        fieldSchema={component?.fieldSchema ?? []}
        data={block.data}
        onChange={(data) => onChange(data)}
      />
    );
  }

  switch (block.type) {
    case "hero": {
      const d = block.data;
      return (
        <>
          <FormField label="Judul">
            <Input value={d.heading} onChange={(e) => onChange({ ...d, heading: e.target.value })} />
          </FormField>
          <FormField label="Subjudul">
            <Textarea rows={2} value={d.subheading} onChange={(e) => onChange({ ...d, subheading: e.target.value })} />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Teks Tombol">
              <Input value={d.ctaLabel} onChange={(e) => onChange({ ...d, ctaLabel: e.target.value })} placeholder="Belanja Sekarang" />
            </FormField>
            <FormField label="Tautan Tombol">
              <Input value={d.ctaHref} onChange={(e) => onChange({ ...d, ctaHref: e.target.value })} placeholder="/produk" />
            </FormField>
          </div>
          <FormField
            label="Warna Aksen (opsional)"
            hint="Kosongkan untuk deteksi otomatis dari warna dominan produk yang ditampilkan."
          >
            <div className="flex items-center gap-2.5">
              <input
                type="color"
                value={d.accentColor ?? "#558b2f"}
                onChange={(e) => onChange({ ...d, accentColor: e.target.value })}
                className="h-10 w-14 shrink-0 cursor-pointer rounded-lg border border-ink-900/15 bg-white p-1"
              />
              <Input
                value={d.accentColor ?? ""}
                onChange={(e) => onChange({ ...d, accentColor: e.target.value || null })}
                placeholder="Otomatis dari produk"
                className="flex-1"
              />
              {d.accentColor && (
                <button
                  type="button"
                  onClick={() => onChange({ ...d, accentColor: null })}
                  className="shrink-0 rounded-lg p-1.5 text-ink-400 hover:bg-ink-900/5"
                  aria-label="Hapus warna manual"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </FormField>
          <FormField label="Produk Ditampilkan" hint="Foto produk (idealnya PNG transparan) yang mengambang di hero, maksimal 4.">
            <ProductPicker
              products={products}
              selectedIds={d.productIds}
              onChange={(productIds) => onChange({ ...d, productIds: productIds.slice(0, 4) })}
            />
          </FormField>
        </>
      );
    }
    case "story": {
      const d = block.data;
      return (
        <>
          <FormField label="Judul">
            <Input value={d.heading} onChange={(e) => onChange({ ...d, heading: e.target.value })} />
          </FormField>
          <FormField label="Isi Cerita">
            <Textarea rows={5} value={d.body} onChange={(e) => onChange({ ...d, body: e.target.value })} />
          </FormField>
          <FormField label="URL Gambar">
            <Input value={d.imageUrl} onChange={(e) => onChange({ ...d, imageUrl: e.target.value })} placeholder="https://..." />
          </FormField>
          <FormField label="Posisi Gambar">
            <Select
              value={d.imagePosition}
              onChange={(e) => onChange({ ...d, imagePosition: e.target.value as "left" | "right" })}
            >
              <option value="left">Kiri</option>
              <option value="right">Kanan</option>
            </Select>
          </FormField>
        </>
      );
    }
    case "featuredProducts": {
      const d = block.data;
      return (
        <>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Judul">
              <Input value={d.heading} onChange={(e) => onChange({ ...d, heading: e.target.value })} />
            </FormField>
            <FormField label="Subjudul">
              <Input value={d.subheading} onChange={(e) => onChange({ ...d, subheading: e.target.value })} />
            </FormField>
          </div>
          <FormField label="Produk Ditonjolkan">
            <ProductPicker
              products={products}
              selectedIds={d.productIds}
              onChange={(productIds) => onChange({ ...d, productIds })}
            />
          </FormField>
        </>
      );
    }
    case "allProducts": {
      const d = block.data;
      return (
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Judul">
            <Input value={d.heading} onChange={(e) => onChange({ ...d, heading: e.target.value })} />
          </FormField>
          <FormField label="Subjudul">
            <Input value={d.subheading} onChange={(e) => onChange({ ...d, subheading: e.target.value })} />
          </FormField>
        </div>
      );
    }
    case "gallery": {
      const d = block.data;
      return (
        <>
          <FormField label="Judul">
            <Input value={d.heading} onChange={(e) => onChange({ ...d, heading: e.target.value })} />
          </FormField>
          <FormField label="Foto Galeri">
            <RepeatableTextList
              name="__gallery_unused"
              type="url"
              defaultValues={d.images.length > 0 ? d.images : undefined}
              placeholder="https://..."
              addLabel="Tambah Foto"
              onListChange={(images) => onChange({ ...d, images })}
            />
          </FormField>
        </>
      );
    }
    case "ingredients": {
      const d = block.data;
      return (
        <>
          <FormField label="Judul">
            <Input value={d.heading} onChange={(e) => onChange({ ...d, heading: e.target.value })} placeholder="Bagaimana Dibuat" />
          </FormField>
          <div className="flex flex-col gap-3">
            {d.items.map((item, index) => (
              <div key={index} className="flex flex-col gap-2 rounded-xl border border-ink-900/8 p-3">
                <div className="flex items-center gap-2">
                  <Input
                    value={item.name}
                    onChange={(e) => {
                      const items = [...d.items];
                      items[index] = { ...item, name: e.target.value };
                      onChange({ ...d, items });
                    }}
                    placeholder="Nama bahan"
                    className="flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => onChange({ ...d, items: d.items.filter((_, i) => i !== index) })}
                    className="shrink-0 rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                    aria-label="Hapus bahan"
                  >
                    <X size={14} />
                  </button>
                </div>
                <Input
                  value={item.imageUrl}
                  onChange={(e) => {
                    const items = [...d.items];
                    items[index] = { ...item, imageUrl: e.target.value };
                    onChange({ ...d, items });
                  }}
                  placeholder="https://... (URL gambar)"
                />
                <Textarea
                  rows={2}
                  value={item.description}
                  onChange={(e) => {
                    const items = [...d.items];
                    items[index] = { ...item, description: e.target.value };
                    onChange({ ...d, items });
                  }}
                  placeholder="Deskripsi singkat bahan ini..."
                />
              </div>
            ))}
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="self-start"
            disabled={d.items.length >= 6}
            onClick={() => onChange({ ...d, items: [...d.items, { name: "", description: "", imageUrl: "" }] })}
          >
            <Plus size={12} /> Tambah Bahan
          </Button>
        </>
      );
    }
    case "profileSpotlight": {
      const d = block.data;
      return (
        <>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Nama">
              <Input value={d.name} onChange={(e) => onChange({ ...d, name: e.target.value })} placeholder="mis. Andi Wijaya" />
            </FormField>
            <FormField label="Peran / Jabatan">
              <Input value={d.role} onChange={(e) => onChange({ ...d, role: e.target.value })} placeholder="mis. Kepala Koki" />
            </FormField>
          </div>
          <FormField label="Deskripsi">
            <Textarea rows={4} value={d.body} onChange={(e) => onChange({ ...d, body: e.target.value })} />
          </FormField>
          <FormField label="URL Gambar">
            <Input value={d.imageUrl} onChange={(e) => onChange({ ...d, imageUrl: e.target.value })} placeholder="https://..." />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Label Badge (opsional)">
              <Input value={d.badgeLabel} onChange={(e) => onChange({ ...d, badgeLabel: e.target.value })} placeholder="mis. Rasa Terbaik!" />
            </FormField>
            <FormField label="Posisi Gambar">
              <Select
                value={d.imagePosition}
                onChange={(e) => onChange({ ...d, imagePosition: e.target.value as "left" | "right" })}
              >
                <option value="left">Kiri</option>
                <option value="right">Kanan</option>
              </Select>
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Teks Tombol (opsional)">
              <Input value={d.ctaLabel} onChange={(e) => onChange({ ...d, ctaLabel: e.target.value })} />
            </FormField>
            <FormField label="Tautan Tombol">
              <Input value={d.ctaHref} onChange={(e) => onChange({ ...d, ctaHref: e.target.value })} placeholder="/produk" />
            </FormField>
          </div>
        </>
      );
    }
    case "testimonial": {
      const d = block.data;
      return (
        <>
          <FormField label="Judul">
            <Input value={d.heading} onChange={(e) => onChange({ ...d, heading: e.target.value })} />
          </FormField>
          <div className="flex flex-col gap-3">
            {d.items.map((item, index) => (
              <div key={index} className="flex flex-col gap-2 rounded-xl border border-ink-900/8 p-3">
                <div className="flex items-center gap-2">
                  <Input
                    value={item.name}
                    onChange={(e) => {
                      const items = [...d.items];
                      items[index] = { ...item, name: e.target.value };
                      onChange({ ...d, items });
                    }}
                    placeholder="Nama pelanggan"
                    className="flex-1"
                  />
                  <Select
                    value={String(item.rating)}
                    onChange={(e) => {
                      const items = [...d.items];
                      items[index] = { ...item, rating: Number(e.target.value) };
                      onChange({ ...d, items });
                    }}
                    className="w-28"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Bintang
                      </option>
                    ))}
                  </Select>
                  <button
                    type="button"
                    onClick={() => onChange({ ...d, items: d.items.filter((_, i) => i !== index) })}
                    className="shrink-0 rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                    aria-label="Hapus testimoni"
                  >
                    <X size={14} />
                  </button>
                </div>
                <Textarea
                  rows={2}
                  value={item.quote}
                  onChange={(e) => {
                    const items = [...d.items];
                    items[index] = { ...item, quote: e.target.value };
                    onChange({ ...d, items });
                  }}
                  placeholder="Kutipan testimoni..."
                />
              </div>
            ))}
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="self-start"
            onClick={() => onChange({ ...d, items: [...d.items, { name: "", quote: "", rating: 5 }] })}
          >
            <Plus size={12} /> Tambah Testimoni
          </Button>
        </>
      );
    }
    case "cta": {
      const d = block.data;
      return (
        <>
          <FormField label="Judul">
            <Input value={d.heading} onChange={(e) => onChange({ ...d, heading: e.target.value })} />
          </FormField>
          <FormField label="Subjudul">
            <Textarea rows={2} value={d.subheading} onChange={(e) => onChange({ ...d, subheading: e.target.value })} />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Teks Tombol">
              <Input value={d.buttonLabel} onChange={(e) => onChange({ ...d, buttonLabel: e.target.value })} />
            </FormField>
            <FormField label="Tautan Tombol">
              <Input value={d.buttonHref} onChange={(e) => onChange({ ...d, buttonHref: e.target.value })} placeholder="/produk" />
            </FormField>
          </div>
        </>
      );
    }
    case "footer": {
      const d = block.data;
      return (
        <>
          <FormField label="Teks Footer">
            <Textarea
              rows={2}
              value={d.text}
              onChange={(e) => onChange({ ...d, text: e.target.value })}
              placeholder="mis. Halaman ini berisi tautan affiliate..."
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="WhatsApp (opsional)">
              <Input
                value={d.contactWhatsapp}
                onChange={(e) => onChange({ ...d, contactWhatsapp: e.target.value })}
                placeholder="0812xxxxxxx"
              />
            </FormField>
            <FormField label="Email (opsional)">
              <Input
                value={d.contactEmail}
                onChange={(e) => onChange({ ...d, contactEmail: e.target.value })}
                placeholder="kontak@merek.com"
              />
            </FormField>
          </div>
        </>
      );
    }
  }
}
