import { PlatformSkeletonShell } from "@/components/platform/PlatformSkeletonShell";
import { DashboardContentSkeleton } from "@/components/admin/AdminContentSkeletons";

export default function Loading() {
  return (
    <PlatformSkeletonShell>
      <DashboardContentSkeleton />
    </PlatformSkeletonShell>
  );
}
