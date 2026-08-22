"use server";

import { requirePlatformAdmin } from "@/lib/platformSession";
import { runAsPlatformAdmin } from "@/lib/organizationOverride";
import {
  createUserAction,
  updateUserAction,
  deleteUserAction,
  type UserFormState,
} from "@/app/admin/(dashboard)/users/actions";

async function withOverride<T>(organizationId: string, fn: () => Promise<T>): Promise<T> {
  const platformAdmin = await requirePlatformAdmin();
  return runAsPlatformAdmin(
    { organizationId, platformAdminName: platformAdmin.name, platformAdminEmail: platformAdmin.email },
    fn
  );
}

export async function platformCreateUserAction(
  organizationId: string,
  prevState: UserFormState,
  formData: FormData
): Promise<UserFormState> {
  return withOverride(organizationId, () => createUserAction(prevState, formData));
}

export async function platformUpdateUserAction(
  organizationId: string,
  prevState: UserFormState,
  formData: FormData
): Promise<UserFormState> {
  return withOverride(organizationId, () => updateUserAction(prevState, formData));
}

export async function platformDeleteUserAction(
  organizationId: string,
  formData: FormData
): Promise<{ error?: string } | void> {
  return withOverride(organizationId, () => deleteUserAction(formData));
}
