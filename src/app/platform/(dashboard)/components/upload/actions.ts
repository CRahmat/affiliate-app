"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { uniqueComponentSlug } from "@/lib/componentUpload/uniqueComponentSlug";

const reviewedFieldSchema = z.object({
  key: z
    .string()
    .min(1)
    .max(60)
    .regex(/^[a-zA-Z0-9_]+$/),
  label: z.string().trim().min(1).max(120),
  type: z.enum(["text", "richtext", "image", "link"]),
  defaultValue: z.string().max(5000),
});

const reviewedSectionSchema = z.object({
  name: z.string().trim().min(2, "Nama section minimal 2 karakter").max(120),
  categoryId: z.uuid({ error: "Kategori wajib dipilih" }),
  htmlTemplate: z.string().min(1),
  cssSource: z.string(),
  sourceUploadName: z.string().max(255).optional(),
  fields: z.array(reviewedFieldSchema).max(30),
});

const approveUploadSchema = z.object({
  sections: z.array(reviewedSectionSchema).min(1, "Minimal satu section").max(20),
});

export type ApproveComponentUploadInput = z.infer<typeof approveUploadSchema>;

export type ApproveComponentUploadResult = { success: true } | { error: string };

/** Simpan section hasil review admin (setelah upload+segmentasi LLM) sebagai baris `Component`
 * baru berkategori "custom" — dipanggil langsung dari klien (bukan lewat `useActionState`),
 * mengikuti pola `createComponentCategoryAction`. */
export async function approveComponentUploadAction(
  input: ApproveComponentUploadInput
): Promise<ApproveComponentUploadResult> {
  const admin = await requirePlatformAdmin();

  const parsed = approveUploadSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data section tidak valid." };
  }

  const maxOrder = await prisma.component.aggregate({ _max: { sortOrder: true } });
  let nextSortOrder = (maxOrder._max.sortOrder ?? -1) + 1;

  for (const section of parsed.data.sections) {
    const slug = await uniqueComponentSlug(section.name);
    await prisma.component.create({
      data: {
        name: section.name,
        slug,
        categoryId: section.categoryId,
        placement: "FLEXIBLE",
        status: "ACTIVE",
        sourceType: "CUSTOM",
        reviewStatus: "APPROVED",
        htmlTemplate: section.htmlTemplate,
        cssSource: section.cssSource,
        fieldSchema: section.fields,
        sourceUploadName: section.sourceUploadName ?? null,
        sortOrder: nextSortOrder++,
        UserIn: admin.id,
        UserUp: admin.id,
      },
    });
  }

  revalidatePath("/platform/components");
  return { success: true };
}
