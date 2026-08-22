import { PlatformSkeletonShell } from "@/components/platform/PlatformSkeletonShell";
import { FormContentSkeleton } from "@/components/admin/AdminContentSkeletons";

export default function Loading() {
  return (
    <PlatformSkeletonShell>
      <FormContentSkeleton />
    </PlatformSkeletonShell>
  );
}
