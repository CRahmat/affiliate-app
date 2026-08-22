import { redirect } from "next/navigation";
import { getCurrentPlatformAdmin } from "@/lib/platformSession";
import { PlatformShell } from "@/components/platform/PlatformShell";

export default async function PlatformDashboardLayout({ children }: { children: React.ReactNode }) {
  const admin = await getCurrentPlatformAdmin();

  if (!admin) {
    redirect("/platform/login");
  }

  return <PlatformShell admin={admin}>{children}</PlatformShell>;
}
