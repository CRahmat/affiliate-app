"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, File as FileIcon, FileArchive, Trash2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { FormField } from "@/components/ui/FormField";
import { ComponentPreviewFrame } from "@/components/platform/ComponentPreviewFrame";
import { CustomComponentRenderer } from "@/components/platform/CustomComponentRenderer";
import { ComponentCategoryCombobox, type ComponentCategoryOption } from "@/components/platform/ComponentCategoryCombobox";
import { substituteFieldPlaceholders } from "@/lib/componentUpload/renderCustomComponent";
import type { DraftField, DraftSection } from "@/lib/componentUpload/schema";
import { approveComponentUploadAction } from "@/app/platform/(dashboard)/components/upload/actions";

type ReviewSection = {
  name: string;
  categoryId: string;
  html: string;
  fields: DraftField[];
};

type Step = "upload" | "pickEntry" | "review";

const STEPS: { key: Step; label: string }[] = [
  { key: "upload", label: "Upload" },
  { key: "pickEntry", label: "Entry Point" },
  { key: "review", label: "Review" },
];

function fieldTypeLabel(type: DraftField["type"]): string {
  return { text: "Teks", richtext: "Teks panjang", image: "Gambar (URL)", link: "Link (URL)" }[type];
}

/** Token `{{tempKey}}` sudah ditaruh di posisi tetap di dalam HTML saat deteksi (`extractFields`
 * di `segmentHeuristic.ts`) — field yang berasal dari `<img src>` cuma valid tetap "image" (isinya
 * jadi `src`), yang dari `<a href>` cuma valid tetap "link" (jadi `href`); mengizinkan tipe lain
 * di sini akan bikin nilainya nyasar ke atribut yang salah tanpa mengubah lokasi tokennya. Field
 * dari teks/heading (`text_...`) boleh dipilih "text" atau "richtext" karena keduanya sama-sama
 * disubstitusi sebagai teks. */
function allowedTypesFor(tempKey: string): DraftField["type"][] {
  if (tempKey.startsWith("image_")) return ["image"];
  if (tempKey.startsWith("link_")) return ["link"];
  return ["text", "richtext"];
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ComponentUploadWizard({ categories: initialCategories }: { categories: ComponentCategoryOption[] }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [categories, setCategories] = useState(initialCategories);
  const [step, setStep] = useState<Step>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [candidates, setCandidates] = useState<string[]>([]);
  const [sourceUploadName, setSourceUploadName] = useState("");
  const [cssSource, setCssSource] = useState("");
  const [sections, setSections] = useState<ReviewSection[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isApproving, startApprove] = useTransition();

  const stepIndex = STEPS.findIndex((s) => s.key === step);

  function handleCategoryCreated(category: ComponentCategoryOption) {
    setCategories((prev) => (prev.some((c) => c.id === category.id) ? prev : [...prev, category]));
  }

  function pickFile(next: File | null) {
    setError(null);
    setFile(next);
  }

  async function submitUpload(uploadFile: File, entryPointPath?: string) {
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.set("file", uploadFile);
      if (entryPointPath) formData.set("entryPointPath", entryPointPath);

      const res = await fetch("/api/platform/components/upload", { method: "POST", body: formData });
      const data = await res.json().catch(() => null);

      if (!data) {
        setError(`Upload gagal (server merespons status ${res.status} tanpa data yang bisa dibaca).`);
        return;
      }
      if (!res.ok) {
        setError(data.error ?? `Upload gagal (status ${res.status}).`);
        return;
      }
      if (data.needsEntryPointPick) {
        setCandidates(data.candidates);
        setStep("pickEntry");
        return;
      }

      setSourceUploadName(data.sourceUploadName ?? uploadFile.name);
      setCssSource(data.cssSource ?? "");
      setSections(
        (data.sections as DraftSection[]).map((s) => ({
          name: s.suggestedName,
          // `suggestedCategory` cuma sebuah key tebakan (mis. "hero", "cta") — hanya berguna
          // kalau sudah ada `ComponentCategory` dengan key yang sama persis, kalau belum tetap
          // dikosongkan supaya admin pilih/buat manual.
          categoryId: categories.find((c) => c.key === s.suggestedCategory)?.id ?? "",
          html: s.html,
          fields: s.fields,
        }))
      );
      setStep("review");
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Tidak bisa terhubung ke server — periksa koneksi lalu coba lagi."
          : `Upload gagal: ${err instanceof Error ? err.message : String(err)}`
      );
    } finally {
      setUploading(false);
    }
  }

  function handleFileSubmit() {
    if (!file) {
      setError("Pilih file ZIP atau HTML dulu.");
      return;
    }
    submitUpload(file);
  }

  function handlePickEntry(path: string) {
    if (!file) return;
    submitUpload(file, path);
  }

  function updateSection(index: number, patch: Partial<ReviewSection>) {
    setSections((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }

  function updateField(sectionIndex: number, fieldIndex: number, patch: Partial<DraftField>) {
    setSections((prev) =>
      prev.map((s, i) =>
        i === sectionIndex ? { ...s, fields: s.fields.map((f, fi) => (fi === fieldIndex ? { ...f, ...patch } : f)) } : s
      )
    );
  }

  function removeField(sectionIndex: number, fieldIndex: number) {
    setSections((prev) =>
      prev.map((s, i) => (i === sectionIndex ? { ...s, fields: s.fields.filter((_, fi) => fi !== fieldIndex) } : s))
    );
  }

  function removeSection(index: number) {
    setSections((prev) => prev.filter((_, i) => i !== index));
  }

  function handleApprove() {
    setError(null);
    const missingCategory = sections.find((s) => !s.categoryId);
    if (missingCategory) {
      setError(`Section "${missingCategory.name}" belum punya kategori.`);
      return;
    }
    startApprove(async () => {
      const result = await approveComponentUploadAction({
        sections: sections.map((s) => ({
          name: s.name,
          categoryId: s.categoryId,
          htmlTemplate: s.html,
          cssSource,
          sourceUploadName,
          fields: s.fields.map((f) => ({ key: f.tempKey, label: f.label, type: f.type, defaultValue: f.defaultValue })),
        })),
      });
      if ("error" in result) {
        setError(result.error);
        return;
      }
      router.push("/platform/components");
    });
  }

  return (
    <div>
      <div className="mb-6">
        <Link
          href="/platform/components"
          className="flex items-center gap-1.5 text-sm font-medium text-ink-500 transition hover:text-ink-900"
        >
          <ArrowLeft size={14} /> Kembali ke Komponen
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-ink-900">Upload Template Komponen</h1>
        <p className="text-sm text-ink-500">
          Upload file ZIP atau HTML — sistem akan memisahkannya jadi beberapa section dan mendeteksi bagian yang bisa
          diedit admin halaman, sebelum kamu review dan setujui.
        </p>
      </div>

      <ol className="mb-6 flex items-center gap-2 text-xs font-medium text-ink-400">
        {STEPS.map((s, i) => (
          <li key={s.key} className="flex items-center gap-2">
            {i > 0 && <span className="h-px w-6 bg-ink-900/10" aria-hidden />}
            <span
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 ${
                i === stepIndex
                  ? "bg-indigo-600 text-white"
                  : i < stepIndex
                    ? "bg-indigo-50 text-indigo-700"
                    : "bg-ink-900/5 text-ink-400"
              }`}
            >
              {i < stepIndex ? <Check size={12} /> : <span>{i + 1}</span>}
              {s.label}
            </span>
          </li>
        ))}
      </ol>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      {step === "upload" && (
        <div className="rounded-2xl border border-ink-900/8 bg-white p-6">
          <input
            ref={fileInputRef}
            type="file"
            accept=".zip,.html,.htm"
            onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
            className="hidden"
          />

          {!file ? (
            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragActive(true);
              }}
              onDragLeave={() => setIsDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragActive(false);
                pickFile(e.dataTransfer.files?.[0] ?? null);
              }}
              aria-label="Pilih atau seret file ZIP/HTML untuk diupload"
              className={`flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed p-10 text-center transition ${
                isDragActive ? "border-brand-400 bg-brand-50" : "border-ink-900/15 hover:border-brand-400 hover:bg-ink-900/2"
              }`}
            >
              <Upload size={28} className={isDragActive ? "text-brand-500" : "text-ink-300"} />
              <p className="mt-3 text-sm font-medium text-ink-900">Klik untuk pilih file, atau seret ke sini</p>
              <p className="mt-1 text-xs text-ink-500">Format: .zip atau .html — maksimal 20MB.</p>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-xl border border-ink-900/10 bg-ink-900/2 p-4">
              {file.name.toLowerCase().endsWith(".zip") ? (
                <FileArchive size={22} className="shrink-0 text-indigo-500" />
              ) : (
                <FileIcon size={22} className="shrink-0 text-indigo-500" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink-900">{file.name}</p>
                <p className="text-xs text-ink-500">{formatBytes(file.size)}</p>
              </div>
              <button
                type="button"
                onClick={() => pickFile(null)}
                disabled={uploading}
                className="shrink-0 cursor-pointer rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-900/5 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Batalkan pilihan file"
              >
                <X size={16} />
              </button>
            </div>
          )}

          <div className="mt-5 flex justify-end">
            <Button type="button" variant="platform" onClick={handleFileSubmit} disabled={!file || uploading}>
              {uploading ? "Memproses..." : "Upload & Analisis"}
            </Button>
          </div>
        </div>
      )}

      {step === "pickEntry" && (
        <div className="rounded-2xl border border-ink-900/8 bg-white p-6">
          <p className="mb-3 text-sm font-medium text-ink-900">
            Ada beberapa file HTML di dalam ZIP ini — pilih yang jadi halaman utama:
          </p>
          <div className="flex flex-col gap-2">
            {candidates.map((path) => (
              <button
                key={path}
                type="button"
                onClick={() => handlePickEntry(path)}
                disabled={uploading}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-ink-900/10 px-3 py-2.5 text-left text-sm text-ink-700 transition hover:border-brand-400 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FileIcon size={15} className="shrink-0 text-ink-400" />
                <span className="truncate">{path}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setStep("upload")}
            disabled={uploading}
            className="mt-4 flex cursor-pointer items-center gap-1.5 text-sm font-medium text-ink-500 transition hover:text-ink-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ArrowLeft size={14} /> Pilih file lain
          </button>
        </div>
      )}

      {step === "review" && (
        <div className="flex flex-col gap-5">
          {sections.length === 0 && (
            <p className="rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-sm text-ink-500">
              Tidak ada section yang terdeteksi dari file ini.
            </p>
          )}

          {sections.map((section, sectionIndex) => {
            const defaults: Record<string, string> = {};
            for (const f of section.fields) defaults[f.tempKey] = f.defaultValue;
            const previewHtml = substituteFieldPlaceholders(
              section.html,
              defaults,
              section.fields.map((f) => ({ key: f.tempKey, type: f.type }))
            );

            return (
              <div key={sectionIndex} className="rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
                <div className="flex items-center justify-between gap-3 border-b border-ink-900/8 px-4 py-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                    {sectionIndex + 1}
                  </span>
                  <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
                    <FormField label="Nama Section">
                      <Input
                        value={section.name}
                        onChange={(e) => updateSection(sectionIndex, { name: e.target.value })}
                      />
                    </FormField>
                    <FormField label="Kategori">
                      <ComponentCategoryCombobox
                        categories={categories}
                        value={section.categoryId}
                        onChange={(categoryId) => updateSection(sectionIndex, { categoryId })}
                        onCategoryCreated={handleCategoryCreated}
                      />
                    </FormField>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSection(sectionIndex)}
                    className="shrink-0 cursor-pointer rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                    aria-label={`Hapus section ${section.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="max-h-72 overflow-auto p-3">
                  <ComponentPreviewFrame>
                    <CustomComponentRenderer html={previewHtml} css={cssSource} />
                  </ComponentPreviewFrame>
                </div>

                <div className="flex flex-col gap-3 border-t border-ink-900/8 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">
                    Field Editable ({section.fields.length})
                  </p>
                  {section.fields.map((field, fieldIndex) => (
                    <div
                      key={field.tempKey}
                      className="grid grid-cols-1 items-start gap-2 rounded-xl border border-dashed border-ink-900/12 p-3 sm:grid-cols-[1fr_140px_1fr_auto]"
                    >
                      <FormField label="Label">
                        <Input
                          value={field.label}
                          onChange={(e) => updateField(sectionIndex, fieldIndex, { label: e.target.value })}
                        />
                      </FormField>
                      <FormField label="Tipe">
                        <Select
                          value={field.type}
                          disabled={allowedTypesFor(field.tempKey).length === 1}
                          onChange={(e) =>
                            updateField(sectionIndex, fieldIndex, { type: e.target.value as DraftField["type"] })
                          }
                        >
                          {allowedTypesFor(field.tempKey).map((t) => (
                            <option key={t} value={t}>
                              {fieldTypeLabel(t)}
                            </option>
                          ))}
                        </Select>
                      </FormField>
                      <FormField label="Nilai Default">
                        {field.type === "richtext" ? (
                          <Textarea
                            value={field.defaultValue}
                            onChange={(e) => updateField(sectionIndex, fieldIndex, { defaultValue: e.target.value })}
                          />
                        ) : (
                          <Input
                            value={field.defaultValue}
                            onChange={(e) => updateField(sectionIndex, fieldIndex, { defaultValue: e.target.value })}
                          />
                        )}
                      </FormField>
                      <button
                        type="button"
                        onClick={() => removeField(sectionIndex, fieldIndex)}
                        className="mt-6 cursor-pointer rounded-lg p-2 text-ink-400 transition hover:bg-ink-900/5 hover:text-red-600"
                        aria-label={`Hapus field ${field.label}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                  {section.fields.length === 0 && (
                    <p className="text-xs text-ink-500">Tidak ada field editable terdeteksi di section ini.</p>
                  )}
                </div>
              </div>
            );
          })}

          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setStep("upload")} disabled={isApproving}>
              Batal
            </Button>
            {sections.length > 0 && (
              <Button type="button" variant="platform" onClick={handleApprove} disabled={isApproving}>
                {isApproving ? "Menyimpan..." : "Setujui & Simpan ke Katalog"}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
