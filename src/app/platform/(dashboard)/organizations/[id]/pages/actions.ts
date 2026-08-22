"use server";

import { requirePlatformAdmin } from "@/lib/platformSession";
import { runAsPlatformAdmin } from "@/lib/organizationOverride";
import {
  createBrandAction,
  updateBrandAction,
  deleteBrandAction,
  reorderBrandsAction,
  saveBrandBlocksAction,
  type BrandFormState,
  type SaveBlocksState,
} from "@/app/admin/(dashboard)/pages/actions";

async function withOverride<T>(organizationId: string, fn: () => Promise<T>): Promise<T> {
  const platformAdmin = await requirePlatformAdmin();
  return runAsPlatformAdmin(
    { organizationId, platformAdminName: platformAdmin.name, platformAdminEmail: platformAdmin.email },
    fn
  );
}

export async function platformCreateBrandAction(
  organizationId: string,
  prevState: BrandFormState,
  formData: FormData
): Promise<BrandFormState> {
  return withOverride(organizationId, () => createBrandAction(prevState, formData));
}

export async function platformUpdateBrandAction(
  organizationId: string,
  prevState: BrandFormState,
  formData: FormData
): Promise<BrandFormState> {
  return withOverride(organizationId, () => updateBrandAction(prevState, formData));
}

export async function platformDeleteBrandAction(
  organizationId: string,
  formData: FormData
): Promise<{ error?: string } | void> {
  return withOverride(organizationId, () => deleteBrandAction(formData));
}

export async function platformReorderBrandsAction(organizationId: string, orderedIds: string[]): Promise<void> {
  return withOverride(organizationId, () => reorderBrandsAction(orderedIds));
}

export async function platformSaveBrandBlocksAction(
  organizationId: string,
  brandId: string,
  blocksJson: string
): Promise<SaveBlocksState> {
  return withOverride(organizationId, () => saveBrandBlocksAction(brandId, blocksJson));
}
