import { AdminSkeletonShell } from "@/components/admin/AdminSkeletonShell";
import { DashboardContentSkeleton } from "@/components/admin/AdminContentSkeletons";

export default function Loading() {
  return (
    <AdminSkeletonShell>
      <DashboardContentSkeleton />
    </AdminSkeletonShell>
  );
}
