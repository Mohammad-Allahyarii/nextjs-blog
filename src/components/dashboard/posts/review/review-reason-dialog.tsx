"use client";

import { useActionState, useId } from "react";

import {
  rejectPostAction,
  takedownPostAction,
} from "@/src/app/dashboard/admin/posts/actions";
import { Button } from "@/src/components/common/Button";
import FormError from "@/src/components/common/form-error";
import Dialog from "@/src/components/ui/dialog";
import Textarea from "@/src/components/ui/textarea";
import { useToast } from "@/src/components/ui/toast";
import {
  initialPostReviewState,
  type PostReviewState,
} from "@/src/lib/types/post-review.types";

export type ReviewReasonDecision = "reject" | "takedown";

const DIALOG_TEXT: Record<
  ReviewReasonDecision,
  { title: string; description: string; confirmLabel: string }
> = {
  reject: {
    title: "رد مقاله",
    description: "دلیل رد برای نویسنده نمایش داده می‌شود.",
    confirmLabel: "رد مقاله",
  },
  takedown: {
    title: "خارج کردن مقاله از انتشار",
    description:
      "مقاله از صفحه‌های عمومی برداشته می‌شود و دلیل آن برای نویسنده نمایش داده می‌شود.",
    confirmLabel: "خارج کردن",
  },
};

const CANCEL_LABEL = "انصراف";
const REASON_LABEL = "دلیل";

type ReviewReasonDialogProps = {
  open: boolean;
  onClose: () => void;
  postId: number;
  decision: ReviewReasonDecision;
};

// Mounted only while open, so a previous error can never leak into the next attempt.
export default function ReviewReasonDialog({
  open,
  onClose,
  postId,
  decision,
}: ReviewReasonDialogProps) {
  const formId = useId();
  const { toast } = useToast();
  const text = DIALOG_TEXT[decision];
  const run = decision === "reject" ? rejectPostAction : takedownPostAction;

  const [state, formAction, pending] = useActionState(
    async (previous: PostReviewState, formData: FormData) => {
      const result = await run(previous, formData);

      if (result.status === "success") {
        toast({ title: result.message, variant: "success" });
        onClose();
      }

      return result;
    },
    initialPostReviewState,
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={text.title}
      description={text.description}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={pending}>
            {CANCEL_LABEL}
          </Button>
          <Button
            type="submit"
            form={formId}
            variant="danger-solid"
            loading={pending}
          >
            {text.confirmLabel}
          </Button>
        </>
      }
    >
      <form id={formId} action={formAction} className="flex flex-col gap-4">
        <input type="hidden" name="id" value={postId} />
        <Textarea
          name="reason"
          label={REASON_LABEL}
          rows={4}
          required
          error={state.status === "error" ? state.fieldErrors?.reason?.[0] : undefined}
        />
        {state.status === "error" ? <FormError>{state.message}</FormError> : null}
      </form>
    </Dialog>
  );
}
