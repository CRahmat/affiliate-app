"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { provisionOrganization } from "@/lib/provisioning";
import { organizationFormDataToInput, organizationCreateSchema, flattenZodError } from "@/lib/validation";

export type OrganizationFormState = {
  formError?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

export async function createOrganizationAction(
  _prevState: OrganizationFormState,
  formData: FormData
): Promise<OrganizationFormState> {
  await requirePlatformAdmin();

  const parsed = organizationCreateSchema.safeParse(organizationFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  try {
    await provisionOrganization({
      name: parsed.data.name,
      domain: parsed.data.domain,
      adminName: parsed.data.adminName,
      adminEmail: parsed.data.adminEmail.toLowerCase(),
      adminPassword: parsed.data.adminPassword,
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      const target = (err.meta?.target as string[] | undefined)?.join(",") ?? "";
      if (target.includes("email")) {
        return { fieldErrors: { adminEmail: "Email ini sudah dipakai admin lain." } };
      }
      if (target.includes("hostname")) {
        return { fieldErrors: { domain: "Domain ini sudah dipakai organisasi lain." } };
      }
      return { formError: "Data ini sudah dipakai sebelumnya." };
    }
    throw err;
  }

  revalidatePath("/platform/organizations");
  return { success: true };
}

export async function deleteOrganizationAction(formData: FormData): Promise<{ error?: string } | void> {
  await requirePlatformAdmin();
  const id = (formData.get("id") ?? "").toString();
  if (!id) return;

  await prisma.organization.delete({ where: { id } });

  revalidatePath("/platform/organizations");
}
