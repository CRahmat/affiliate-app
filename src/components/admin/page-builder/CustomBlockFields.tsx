"use client";

import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { FormField } from "@/components/ui/FormField";
import { parseFieldSchema } from "@/lib/customComponentFields";

/** Form field editable untuk section "custom" (hasil upload template), dibentuk otomatis dari
 * `Component.fieldSchema` milik komponen yang direferensikan — bukan tipe data statis seperti
 * block bawaan lain, karena tiap komponen upload punya field-nya sendiri. Field gambar/link
 * tetap berupa input URL teks, konsisten dengan field gambar lain di seluruh PageBuilder
 * (belum ada upload file di level Page). */
export function CustomBlockFields({
  fieldSchema,
  data,
  onChange,
}: {
  fieldSchema: unknown;
  data: Record<string, string>;
  onChange: (data: Record<string, string>) => void;
}) {
  const fields = parseFieldSchema(fieldSchema);

  if (fields.length === 0) {
    return <p className="text-sm text-ink-500">Komponen ini tidak punya field yang bisa diedit.</p>;
  }

  return (
    <>
      {fields.map((field) => (
        <FormField key={field.key} label={field.label}>
          {field.type === "richtext" ? (
            <Textarea
              rows={4}
              value={data[field.key] ?? ""}
              onChange={(e) => onChange({ ...data, [field.key]: e.target.value })}
            />
          ) : (
            <Input
              value={data[field.key] ?? ""}
              onChange={(e) => onChange({ ...data, [field.key]: e.target.value })}
              placeholder={field.type === "image" || field.type === "link" ? "https://..." : undefined}
            />
          )}
        </FormField>
      ))}
    </>
  );
}
