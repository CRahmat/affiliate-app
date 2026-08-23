import { PlatformSkeletonShell } from "@/components/platform/PlatformSkeletonShell";
import { CardStackContentSkeleton } from "@/components/admin/AdminContentSkeletons";

export default function Loading() {
  return (
    <PlatformSkeletonShell>
      <CardStackContentSkeleton cards={2} />
    </PlatformSkeletonShell>
  );
}
