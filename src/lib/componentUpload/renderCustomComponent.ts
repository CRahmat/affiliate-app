import type { CustomComponentFieldType } from "@/lib/customComponentFields";

const PLACEHOLDER_RE = /\{\{([a-zA-Z0-9_]+)\}\}/g;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Buang skema URL berbahaya (mis. `javascript:`) dari nilai yang bakal dipakai sebagai href/src
 * — page admin adalah tingkat kepercayaan lebih rendah dari platform admin yang meng-upload
 * template, jadi nilai yang mereka isi butuh guard tambahan ini di titik substitusi. Cuma dipakai
 * untuk field "link"/"image" (satu-satunya yang disubstitusi ke atribut URL) — menerapkannya ke
 * field "text"/"richtext" biasa akan mengosongkan nilai sah yang kebetulan berawalan mirip skema
 * URL (mis. teks dokumentasi yang menyebut "data:...") padahal tidak pernah dipakai sebagai URL. */
function sanitizeUrlValue(value: string): string {
  const trimmed = value.trim();
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return "";
  return value;
}

type FieldTypeInfo = { key: string; type: CustomComponentFieldType };

/** Ganti token `{{fieldKey}}` di dalam HTML template dengan nilai dari `data`, di-escape supaya
 * teks yang diisi admin page tidak bisa menyuntikkan markup baru — ini satu-satunya titik di
 * pipeline tempat string yang diisi page admin (tingkat kepercayaan lebih rendah) bertemu
 * perakitan HTML mentah. `fields` (opsional — dilewatkan kalau tersedia) memberi tahu tipe tiap
 * key supaya: (1) sanitasi skema URL cuma diterapkan ke field "link"/"image", dan (2) newline di
 * field "richtext" diubah jadi `<br>` supaya paragraf panjang tidak kolaps jadi satu baris seperti
 * default HTML. Tanpa `fields`, semua token diperlakukan sebagai teks polos. */
export function substituteFieldPlaceholders(
  htmlTemplate: string,
  data: Record<string, string>,
  fields?: FieldTypeInfo[]
): string {
  const typeByKey = new Map(fields?.map((f) => [f.key, f.type]));
  return htmlTemplate.replace(PLACEHOLDER_RE, (match, key: string) => {
    const raw = data[key] ?? "";
    const type = typeByKey.get(key);
    const value = type === "link" || type === "image" ? sanitizeUrlValue(raw) : raw;
    const escaped = escapeHtml(value);
    return type === "richtext" ? escaped.replace(/\n/g, "<br>") : escaped;
  });
}
