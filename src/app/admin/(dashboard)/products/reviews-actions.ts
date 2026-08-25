"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePrivilege } from "@/lib/session";
import { reviewFormDataToInput, reviewSchema, flattenZodError } from "@/lib/validation";

export type ReviewItem = {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  reviewedAt: Date | string;
};

export type ReviewFormState = {
  formError?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
  review?: ReviewItem;
};

export async function createReviewAction(
  _prevState: ReviewFormState,
  formData: FormData
): Promise<ReviewFormState> {
  await requirePrivilege("products");

  const productId = (formData.get("productId") ?? "").toString();
  if (!productId) return { formError: "Produk tidak ditemukan." };

  const parsed = reviewSchema.safeParse(reviewFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const maxOrder = await prisma.productReview.aggregate({
    where: { productId },
    _max: { sortOrder: true },
  });
  const review = await prisma.productReview.create({
    data: { ...parsed.data, productId, sortOrder: (maxOrder._max.sortOrder ?? -1) + 1 },
    select: { id: true, reviewerName: true, rating: true, comment: true, reviewedAt: true },
  });

  revalidatePath("/");
  revalidatePath("/admin/products");
  return { success: true, review };
}

export async function updateReviewAction(
  _prevState: ReviewFormState,
  formData: FormData
): Promise<ReviewFormState> {
  await requirePrivilege("products");

  const id = (formData.get("id") ?? "").toString();
  if (!id) return { formError: "Review tidak ditemukan." };

  const parsed = reviewSchema.safeParse(reviewFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const review = await prisma.productReview.update({
    where: { id },
    data: parsed.data,
    select: { id: true, reviewerName: true, rating: true, comment: true, reviewedAt: true },
  });

  revalidatePath("/");
  revalidatePath("/admin/products");
  return { success: true, review };
}

export async function deleteReviewAction(formData: FormData): Promise<void> {
  await requirePrivilege("products");
  const id = (formData.get("id") ?? "").toString();
  if (!id) return;

  await prisma.productReview.delete({ where: { id } });

  revalidatePath("/");
  revalidatePath("/admin/products");
}
