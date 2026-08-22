"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import {
  hashPassword,
  createSessionToken,
  sessionCookieOptions,
  SESSION_COOKIE_NAME,
  IMPERSONATION_COOKIE_NAME,
} from "@/lib/auth";
import {
  domainFormDataToInput,
  domainSchema,
  organizationCreateSchema,
  subscriptionFormDataToInput,
  subscriptionSchema,
  renewalSchema,
  flattenZodError,
} from "@/lib/validation";

export type SimpleFormState = {
  formError?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

export async function renameOrganizationAction(
  organizationId: string,
  _prevState: SimpleFormState,
  formData: FormData
): Promise<SimpleFormState> {
  await requirePlatformAdmin();

  const name = (formData.get("name") ?? "").toString().trim();
  if (name.length < 2) {
    return { fieldErrors: { name: "Nama organisasi minimal 2 karakter" } };
  }

  await prisma.organization.update({ where: { id: organizationId }, data: { name } });

  revalidatePath(`/platform/organizations/${organizationId}`);
  revalidatePath("/platform/organizations");
  return { success: true };
}

export async function addDomainAction(
  organizationId: string,
  _prevState: SimpleFormState,
  formData: FormData
): Promise<SimpleFormState> {
  await requirePlatformAdmin();

  const parsed = domainSchema.safeParse(domainFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  try {
    await prisma.domain.create({ data: { organizationId, hostname: parsed.data.hostname } });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { fieldErrors: { hostname: "Domain ini sudah dipakai organisasi lain." } };
    }
    throw err;
  }

  revalidatePath(`/platform/organizations/${organizationId}`);
  return { success: true };
}

export async function removeDomainAction(formData: FormData): Promise<void> {
  await requirePlatformAdmin();
  const id = (formData.get("id") ?? "").toString();
  const organizationId = (formData.get("organizationId") ?? "").toString();
  if (!id) return;

  await prisma.domain.delete({ where: { id } });

  if (organizationId) revalidatePath(`/platform/organizations/${organizationId}`);
}

export async function updateSubscriptionAction(
  organizationId: string,
  _prevState: SimpleFormState,
  formData: FormData
): Promise<SimpleFormState> {
  await requirePlatformAdmin();

  const parsed = subscriptionSchema.safeParse(subscriptionFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  await prisma.organization.update({
    where: { id: organizationId },
    data: {
      subscriptionStatus: parsed.data.status,
      subscriptionExpiresAt: parsed.data.expiresAt ?? null,
      subscriptionNotes: parsed.data.notes ?? null,
    },
  });

  revalidatePath(`/platform/organizations/${organizationId}`);
  revalidatePath("/platform/organizations");
  revalidatePath("/platform");
  return { success: true };
}

export async function renewSubscriptionAction(
  organizationId: string,
  _prevState: SimpleFormState,
  formData: FormData
): Promise<SimpleFormState> {
  await requirePlatformAdmin();

  const parsed = renewalSchema.safeParse({ durationMonths: formData.get("durationMonths") });
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const org = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: { subscriptionExpiresAt: true },
  });
  if (!org) {
    return { formError: "Organisasi tidak ditemukan." };
  }

  // Selalu dimulai dari H+1 tanggal transaksi ini, bukan dari sisa masa berlaku sebelumnya.
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() + 1);
  const newExpiresAt = new Date(start);
  newExpiresAt.setMonth(newExpiresAt.getMonth() + parsed.data.durationMonths);

  await prisma.$transaction([
    prisma.subscriptionRenewal.create({
      data: {
        organizationId,
        durationMonths: parsed.data.durationMonths,
        previousExpiresAt: org.subscriptionExpiresAt,
        newExpiresAt,
      },
    }),
    prisma.organization.update({
      where: { id: organizationId },
      data: { subscriptionStatus: "ACTIVE", subscriptionExpiresAt: newExpiresAt },
    }),
  ]);

  revalidatePath(`/platform/organizations/${organizationId}`);
  revalidatePath("/platform/organizations");
  revalidatePath("/platform");
  return { success: true };
}

export async function impersonateAdminAction(formData: FormData): Promise<void> {
  await requirePlatformAdmin();

  const id = (formData.get("id") ?? "").toString();
  const organizationId = (formData.get("organizationId") ?? "").toString();
  if (!id || !organizationId) return;

  const adminUser = await prisma.adminUser.findFirst({ where: { id, organizationId }, select: { id: true } });
  if (!adminUser) return;

  const token = await createSessionToken(adminUser.id);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, sessionCookieOptions);
  cookieStore.set(IMPERSONATION_COOKIE_NAME, organizationId, sessionCookieOptions);

  redirect("/admin");
}

const addAdminSchema = organizationCreateSchema.pick({ adminName: true, adminEmail: true, adminPassword: true });

export async function addAdminToOrganizationAction(
  organizationId: string,
  _prevState: SimpleFormState,
  formData: FormData
): Promise<SimpleFormState> {
  await requirePlatformAdmin();

  const parsed = addAdminSchema.safeParse({
    adminName: (formData.get("adminName") ?? "").toString(),
    adminEmail: (formData.get("adminEmail") ?? "").toString(),
    adminPassword: (formData.get("adminPassword") ?? "").toString(),
  });
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const role = await prisma.role.findFirst({
    where: { organizationId, slug: "super-admin" },
    select: { id: true },
  });
  if (!role) {
    return { formError: "Role default organisasi ini tidak ditemukan." };
  }

  try {
    const passwordHash = await hashPassword(parsed.data.adminPassword);
    await prisma.adminUser.create({
      data: {
        organizationId,
        name: parsed.data.adminName,
        email: parsed.data.adminEmail.toLowerCase(),
        roleId: role.id,
        passwordHash,
      },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { fieldErrors: { adminEmail: "Email ini sudah dipakai admin lain." } };
    }
    throw err;
  }

  revalidatePath(`/platform/organizations/${organizationId}`);
  return { success: true };
}
