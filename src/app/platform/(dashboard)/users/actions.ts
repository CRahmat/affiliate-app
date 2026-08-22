"use server";

import { requirePlatformAdmin } from "@/lib/platformSession";
import { getRoleOptions } from "@/lib/roles";

export async function getUserFormOptionsAction(organizationId: string): Promise<{ roles: { id: string; name: string }[] }> {
  await requirePlatformAdmin();
  const roles = await getRoleOptions(organizationId);
  return { roles };
}
