import { AdminSkeletonShell } from "@/components/admin/AdminSkeletonShell";
import { FormContentSkeleton } from "@/components/admin/AdminContentSkeletons";

export default function Loading() {
  return (
    <AdminSkeletonShell>
      <FormContentSkeleton />
    </AdminSkeletonShell>
  );
}
