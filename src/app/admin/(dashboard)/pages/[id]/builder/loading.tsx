import { AdminSkeletonShell } from "@/components/admin/AdminSkeletonShell";
import { CardStackContentSkeleton } from "@/components/admin/AdminContentSkeletons";

export default function Loading() {
  return (
    <AdminSkeletonShell>
      <CardStackContentSkeleton cards={2} />
    </AdminSkeletonShell>
  );
}
