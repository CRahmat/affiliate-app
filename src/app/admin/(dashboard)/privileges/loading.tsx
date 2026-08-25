import { TableContentSkeleton } from "@/components/admin/AdminContentSkeletons";

export default function Loading() {
  return (
    <TableContentSkeleton rows={6} columns={4} avatar="none" />
  );
}
