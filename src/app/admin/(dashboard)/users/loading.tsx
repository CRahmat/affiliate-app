import { TableContentSkeleton } from "@/components/admin/AdminContentSkeletons";

export default function Loading() {
  return (
    <TableContentSkeleton rows={5} columns={5} avatar="circle" />
  );
}
