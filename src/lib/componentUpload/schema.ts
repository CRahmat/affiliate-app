import { z } from "zod";

/** Field editable hasil deteksi LLM di dalam satu section — `tempKey` dipakai sebagai token
 * placeholder `{{tempKey}}` di dalam `html` section yang sama. */
export const draftFieldSchema = z.object({
  tempKey: z
    .string()
    .min(1)
    .max(60)
    .regex(/^[a-zA-Z0-9_]+$/),
  label: z.string().min(1).max(120),
  type: z.enum(["text", "richtext", "image", "link"]),
  defaultValue: z.string().max(5000),
});
export type DraftField = z.infer<typeof draftFieldSchema>;

export const draftSectionSchema = z.object({
  suggestedName: z.string().min(1).max(120),
  suggestedCategory: z.string().min(1).max(60),
  html: z.string().min(1),
  fields: z.array(draftFieldSchema).max(30),
});
export type DraftSection = z.infer<typeof draftSectionSchema>;

export const segmentationResultSchema = z.object({
  sections: z.array(draftSectionSchema).max(20),
});
export type SegmentationResult = z.infer<typeof segmentationResultSchema>;
