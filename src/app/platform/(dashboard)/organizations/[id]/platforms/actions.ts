"use server";

import { requirePlatformAdmin } from "@/lib/platformSession";
import { runAsPlatformAdmin } from "@/lib/organizationOverride";
import {
  createPlatformAction,
  updatePlatformAction,
  deletePlatformAction,
  reorderPlatformsAction,
  type PlatformFormState,
} from "@/app/admin/(dashboard)/platforms/actions";

async function withOverride<T>(organizationId: string, fn: () => Promise<T>): Promise<T> {
  const platformAdmin = await requirePlatformAdmin();
  return runAsPlatformAdmin(
    { organizationId, platformAdminName: platformAdmin.name, platformAdminEmail: platformAdmin.email },
    fn
  );
}

export async function platformCreatePlatformAction(
  organizationId: string,
  prevState: PlatformFormState,
  formData: FormData
): Promise<PlatformFormState> {
  return withOverride(organizationId, () => createPlatformAction(prevState, formData));
}

export async function platformUpdatePlatformAction(
  organizationId: string,
  prevState: PlatformFormState,
  formData: FormData
): Promise<PlatformFormState> {
  return withOverride(organizationId, () => updatePlatformAction(prevState, formData));
}

export async function platformDeletePlatformAction(
  organizationId: string,
  formData: FormData
): Promise<{ error?: string } | void> {
  return withOverride(organizationId, () => deletePlatformAction(formData));
}

export async function platformReorderPlatformsAction(organizationId: string, orderedIds: string[]): Promise<void> {
  return withOverride(organizationId, () => reorderPlatformsAction(orderedIds));
}
