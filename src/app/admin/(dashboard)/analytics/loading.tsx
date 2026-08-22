import { AdminSkeletonShell } from "@/components/admin/AdminSkeletonShell";
import { AnalyticsContentSkeleton } from "@/components/admin/AdminContentSkeletons";

export default function Loading() {
  return (
    <AdminSkeletonShell>
      <AnalyticsContentSkeleton />
    </AdminSkeletonShell>
  );
}
