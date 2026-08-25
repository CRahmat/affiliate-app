export type CustomComponentFieldType = "text" | "richtext" | "image" | "link";

export type CustomComponentField = {
  key: string;
  label: string;
  type: CustomComponentFieldType;
  defaultValue: string;
};

const FIELD_TYPES: CustomComponentFieldType[] = ["text", "richtext", "image", "link"];

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Parse longgar untuk baca `Component.fieldSchema` dari DB — entri tidak valid difilter,
 * bukan bikin halaman error, mengikuti pola `parseThemeBlocks`/`parsePageContentBlocks`
 * di `pageBlocks.ts`. */
export function parseFieldSchema(value: unknown): CustomComponentField[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((f): f is Record<string, unknown> => {
      if (!isPlainObject(f)) return false;
      if (typeof f.key !== "string" || typeof f.label !== "string") return false;
      if (typeof f.type !== "string" || !FIELD_TYPES.includes(f.type as CustomComponentFieldType)) return false;
      return typeof f.defaultValue === "string";
    })
    .map((f) => ({
      key: f.key as string,
      label: f.label as string,
      type: f.type as CustomComponentFieldType,
      defaultValue: f.defaultValue as string,
    }));
}

export function defaultsFromFieldSchema(fields: CustomComponentField[]): Record<string, string> {
  const data: Record<string, string> = {};
  for (const field of fields) data[field.key] = field.defaultValue;
  return data;
}
