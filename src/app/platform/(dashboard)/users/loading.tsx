import { PlatformSkeletonShell } from "@/components/platform/PlatformSkeletonShell";
import { TableContentSkeleton } from "@/components/admin/AdminContentSkeletons";

export default function Loading() {
  return (
    <PlatformSkeletonShell>
      <TableContentSkeleton rows={6} />
    </PlatformSkeletonShell>
  );
}
