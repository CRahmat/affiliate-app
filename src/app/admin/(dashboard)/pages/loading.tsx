import { AdminSkeletonShell } from "@/components/admin/AdminSkeletonShell";
import { TableContentSkeleton } from "@/components/admin/AdminContentSkeletons";

export default function Loading() {
  return (
    <AdminSkeletonShell>
      <TableContentSkeleton rows={5} />
    </AdminSkeletonShell>
  );
}
