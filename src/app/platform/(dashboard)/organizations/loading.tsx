import { TableContentSkeleton } from "@/components/admin/AdminContentSkeletons";

export default function Loading() {
  return (
    <TableContentSkeleton rows={6} columns={8} avatar="none" />
  );
}
