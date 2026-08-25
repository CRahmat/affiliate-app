import { CardGridContentSkeleton } from "@/components/admin/AdminContentSkeletons";

export default function Loading() {
  return (
    <CardGridContentSkeleton cards={8} filters={4} extraButton />
  );
}
