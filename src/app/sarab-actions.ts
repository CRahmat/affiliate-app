"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentOrganizationId } from "@/lib/organization";

export type ReservationFormState = { success?: boolean; error?: string };

export async function createReservationRequestAction(
  _prev: ReservationFormState,
  formData: FormData
): Promise<ReservationFormState> {
  const name = (formData.get("name") ?? "").toString().trim();
  const phone = (formData.get("phone") ?? "").toString().trim();
  const email = (formData.get("email") ?? "").toString().trim();
  const guests = (formData.get("guests") ?? "").toString().trim();
  const date = (formData.get("date") ?? "").toString().trim();
  const time = (formData.get("time") ?? "").toString().trim();
  const note = (formData.get("note") ?? "").toString().trim();

  if (!name || !phone || !email || !guests || !date || !time) {
    return { error: "Mohon lengkapi semua kolom yang wajib diisi." };
  }

  const organizationId = await getCurrentOrganizationId();
  await prisma.reservationRequest.create({
    data: { organizationId, name, phone, email, guests, date, time, note: note || null },
  });

  return { success: true };
}

export type ContactFormState = { success?: boolean; error?: string };

export async function createContactMessageAction(
  _prev: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const name = (formData.get("name") ?? "").toString().trim();
  const email = (formData.get("email") ?? "").toString().trim();
  const phone = (formData.get("phone") ?? "").toString().trim();
  const subject = (formData.get("subject") ?? "").toString().trim();
  const message = (formData.get("message") ?? "").toString().trim();

  if (!name || !email || !subject || !message) {
    return { error: "Mohon lengkapi semua kolom yang wajib diisi." };
  }

  const organizationId = await getCurrentOrganizationId();
  await prisma.contactMessage.create({
    data: { organizationId, name, email, phone: phone || null, subject, message },
  });

  return { success: true };
}
