"use server";

import { requirePlatformAdmin } from "@/lib/platformSession";
import { runAsPlatformAdmin } from "@/lib/organizationOverride";
import {
  createProductAction,
  updateProductAction,
  deleteProductAction,
  reorderProductsAction,
  type ProductFormState,
} from "@/app/admin/(dashboard)/products/actions";

async function withOverride<T>(organizationId: string, fn: () => Promise<T>): Promise<T> {
  const platformAdmin = await requirePlatformAdmin();
  return runAsPlatformAdmin(
    { organizationId, platformAdminName: platformAdmin.name, platformAdminEmail: platformAdmin.email },
    fn
  );
}

export async function platformCreateProductAction(
  organizationId: string,
  prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  return withOverride(organizationId, () => createProductAction(prevState, formData));
}

export async function platformUpdateProductAction(
  organizationId: string,
  prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  return withOverride(organizationId, () => updateProductAction(prevState, formData));
}

export async function platformDeleteProductAction(organizationId: string, formData: FormData): Promise<void> {
  return withOverride(organizationId, () => deleteProductAction(formData));
}

export async function platformReorderProductsAction(organizationId: string, orderedIds: string[]): Promise<void> {
  return withOverride(organizationId, () => reorderProductsAction(orderedIds));
}
