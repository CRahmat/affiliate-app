"use server";

import { requirePlatformAdmin } from "@/lib/platformSession";
import { runAsPlatformAdmin } from "@/lib/organizationOverride";
import {
  createPageAction,
  updatePageAction,
  deletePageAction,
  reorderPagesAction,
  savePageBlocksAction,
  type PageFormState,
  type SaveBlocksState,
} from "@/app/admin/(dashboard)/pages/actions";

async function withOverride<T>(organizationId: string, fn: () => Promise<T>): Promise<T> {
  const platformAdmin = await requirePlatformAdmin();
  return runAsPlatformAdmin(
    { organizationId, platformAdminName: platformAdmin.name, platformAdminEmail: platformAdmin.email },
    fn
  );
}

export async function platformCreatePageAction(
  organizationId: string,
  prevState: PageFormState,
  formData: FormData
): Promise<PageFormState> {
  return withOverride(organizationId, () => createPageAction(prevState, formData));
}

export async function platformUpdatePageAction(
  organizationId: string,
  prevState: PageFormState,
  formData: FormData
): Promise<PageFormState> {
  return withOverride(organizationId, () => updatePageAction(prevState, formData));
}

export async function platformDeletePageAction(
  organizationId: string,
  formData: FormData
): Promise<{ error?: string } | void> {
  return withOverride(organizationId, () => deletePageAction(formData));
}

export async function platformReorderPagesAction(organizationId: string, orderedIds: string[]): Promise<void> {
  return withOverride(organizationId, () => reorderPagesAction(orderedIds));
}

export async function platformSavePageBlocksAction(
  organizationId: string,
  pageId: string,
  blocksJson: string
): Promise<SaveBlocksState> {
  return withOverride(organizationId, () => savePageBlocksAction(pageId, blocksJson));
}
