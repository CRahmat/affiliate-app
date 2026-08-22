"use client";

import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/Select";
import { FormField } from "@/components/ui/FormField";

export function TenantSettingsPicker({
  organizations,
  currentOrgId,
}: {
  organizations: { id: string; name: string }[];
  currentOrgId?: string;
}) {
  const router = useRouter();

  return (
    <FormField label="Pilih Tenant" hint="Pilih tenant untuk mengubah pengaturan situsnya.">
      <Select
        defaultValue={currentOrgId ?? ""}
        onChange={(e) => router.push(`/platform/settings?org=${e.target.value}`)}
      >
        <option value="" disabled>
          Pilih tenant...
        </option>
        {organizations.map((org) => (
          <option key={org.id} value={org.id}>
            {org.name}
          </option>
        ))}
      </Select>
    </FormField>
  );
}
