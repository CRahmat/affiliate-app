import { TableContentSkeleton } from "@/components/admin/AdminContentSkeletons";

export default function Loading() {
  return (
    <TableContentSkeleton rows={5} columns={4} controls="reorder" avatar="circle" />
  );
}
