"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Star } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ReviewForm } from "@/components/admin/ReviewForm";
import {
  createReviewAction,
  updateReviewAction,
  deleteReviewAction,
  type ReviewItem,
} from "@/app/admin/(dashboard)/products/reviews-actions";
import { confirmAction } from "@/lib/confirm";

type Mode = { type: "list" } | { type: "add" } | { type: "edit"; review: ReviewItem };

export function ProductReviewsModal({
  open,
  onClose,
  productId,
  productName,
  reviews,
}: {
  open: boolean;
  onClose: () => void;
  productId: string | null;
  productName: string;
  reviews: ReviewItem[];
}) {
  const router = useRouter();
  const [prevReviews, setPrevReviews] = useState(reviews);
  const [items, setItems] = useState(reviews);
  if (reviews !== prevReviews) {
    setPrevReviews(reviews);
    setItems(reviews);
  }
  const [mode, setMode] = useState<Mode>({ type: "list" });
  const [isPending, startTransition] = useTransition();

  function handleClose() {
    setMode({ type: "list" });
    onClose();
  }

  function handleCreated(review: ReviewItem) {
    setItems((prev) => [...prev, review]);
    setMode({ type: "list" });
    router.refresh();
  }

  function handleUpdated(review: ReviewItem) {
    setItems((prev) => prev.map((r) => (r.id === review.id ? review : r)));
    setMode({ type: "list" });
    router.refresh();
  }

  async function handleDelete(id: string) {
    const confirmed = await confirmAction({
      title: "Hapus review ini?",
      text: "Tindakan ini tidak bisa dibatalkan.",
    });
    if (!confirmed) return;
    const formData = new FormData();
    formData.set("id", id);
    startTransition(() => {
      deleteReviewAction(formData);
    });
    setItems((prev) => prev.filter((r) => r.id !== id));
    router.refresh();
  }

  return (
    <Modal open={open} onClose={handleClose} title={`Review: ${productName}`} size="lg">
      {productId && mode.type === "list" && (
        <div className="flex flex-col gap-4">
          {items.length === 0 ? (
            <p className="rounded-xl border border-dashed border-ink-900/15 bg-canvas-50 p-6 text-center text-sm text-ink-500">
              Belum ada review untuk produk ini.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {items.map((review) => (
                <li key={review.id} className="rounded-xl border border-ink-900/8 bg-white p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-ink-900">{review.reviewerName}</p>
                      <div className="mt-0.5 flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={13}
                            className={i < review.rating ? "fill-accent-400 text-accent-400" : "text-ink-400/30"}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setMode({ type: "edit", review })}
                        className="rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-900/5 hover:text-ink-900"
                        aria-label="Edit review"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(review.id)}
                        className="rounded-lg p-1.5 text-red-500 transition hover:bg-red-50"
                        aria-label="Hapus review"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-ink-700">{review.comment}</p>
                </li>
              ))}
            </ul>
          )}

          <Button type="button" variant="secondary" size="sm" className="self-start" onClick={() => setMode({ type: "add" })}>
            <Plus size={12} /> Tambah Review
          </Button>
        </div>
      )}

      {productId && mode.type === "add" && (
        <ReviewForm
          action={createReviewAction}
          submitLabel="Simpan Review"
          productId={productId}
          onSuccess={handleCreated}
          onCancel={() => setMode({ type: "list" })}
        />
      )}

      {productId && mode.type === "edit" && (
        <ReviewForm
          key={mode.review.id}
          action={updateReviewAction}
          submitLabel="Simpan Perubahan"
          productId={productId}
          defaultValues={mode.review}
          onSuccess={handleUpdated}
          onCancel={() => setMode({ type: "list" })}
        />
      )}
    </Modal>
  );
}
