"use client";

import { useActionState, useEffect } from "react";
import type { ReviewFormState, ReviewItem } from "@/app/admin/(dashboard)/products/reviews-actions";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";

type ReviewFormProps = {
  action: (prevState: ReviewFormState, formData: FormData) => Promise<ReviewFormState>;
  submitLabel: string;
  productId: string;
  defaultValues?: { id?: string; reviewerName: string; rating: number; comment: string };
  onSuccess?: (review: ReviewItem) => void;
  onCancel?: () => void;
};

const initialState: ReviewFormState = {};

export function ReviewForm({
  action,
  submitLabel,
  productId,
  defaultValues,
  onSuccess,
  onCancel,
}: ReviewFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const errors = state.fieldErrors ?? {};

  useEffect(() => {
    if (state.success && state.review) onSuccess?.(state.review);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.success]);

  return (
    <form action={formAction} className="flex flex-col gap-4 rounded-xl border border-ink-900/8 bg-canvas-50 p-4">
      <input type="hidden" name="productId" value={productId} />
      {defaultValues?.id && <input type="hidden" name="id" value={defaultValues.id} />}

      {state.formError && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600" role="alert">
          {state.formError}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Nama Reviewer" error={errors.reviewerName}>
          <Input
            name="reviewerName"
            defaultValue={defaultValues?.reviewerName}
            required
            placeholder="mis. Sari W."
          />
        </FormField>
        <FormField label="Rating" error={errors.rating}>
          <Select name="rating" defaultValue={defaultValues?.rating ?? 5} required>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} Bintang
              </option>
            ))}
          </Select>
        </FormField>
      </div>

      <FormField label="Komentar" error={errors.comment}>
        <Textarea
          name="comment"
          defaultValue={defaultValues?.comment}
          rows={3}
          required
          placeholder="Tuliskan komentar review..."
        />
      </FormField>

      <div className="flex items-center gap-3">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Menyimpan..." : submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Batal
          </Button>
        )}
      </div>
    </form>
  );
}
