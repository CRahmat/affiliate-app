"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePrivilege } from "@/lib/session";
import { siteSettingFormDataToInput, siteSettingSchema, flattenZodError } from "@/lib/validation";

export type SiteSettingFormState = {
  formError?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

export async function updateSiteSettingsAction(
  _prevState: SiteSettingFormState,
  formData: FormData
): Promise<SiteSettingFormState> {
  const admin = await requirePrivilege("settings");

  const parsed = siteSettingSchema.safeParse(siteSettingFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  await prisma.siteSetting.upsert({
    where: { organizationId: admin.organizationId },
    create: { organizationId: admin.organizationId, ...parsed.data },
    update: parsed.data,
  });

  revalidatePath("/");
  revalidatePath("/admin/settings");
  return { success: true };
}
