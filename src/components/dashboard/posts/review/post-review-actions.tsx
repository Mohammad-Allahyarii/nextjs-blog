"use client";

import { useActionState, useState } from "react";

import { approvePostAction } from "@/src/app/dashboard/admin/posts/actions";
import ReviewReasonDialog, {
  type ReviewReasonDecision,
} from "@/src/components/dashboard/posts/review/review-reason-dialog";
import { Button } from "@/src/components/common/Button";
import { useToast } from "@/src/components/ui/toast";
import { PostStatus } from "@/src/generated/prisma/enums";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";
import {
  initialPostReviewState,
  type PostReviewState,
} from "@/src/lib/types/post-review.types";
import { cn } from "@/src/lib/utils/ui.utils";

const APPROVE_LABEL = "تأیید و انتشار";
const REJECT_LABEL = "رد مقاله";
const TAKEDOWN_LABEL = "خارج کردن از انتشار";
const DECISION_TITLE = "تصمیم تحریریه";

const DANGER_TRIGGER_CLASSES =
  "text-danger hover:bg-danger-soft hover:text-danger";
const ACTION_BUTTON_CLASSES = "w-full sm:w-auto";
const CARD_CLASSES =
  "flex flex-col gap-4 rounded-card border border-border bg-surface-notebook p-card";
const ACTIONS_ROW_CLASSES =
  "flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center";

type ApprovePostFormProps = {
  postId: number;
};

function ApprovePostForm({ postId }: ApprovePostFormProps) {
  const { toast } = useToast();

  const [, formAction, pending] = useActionState(
    async (previous: PostReviewState, formData: FormData) => {
      const result = await approvePostAction(previous, formData);

      if (result.status === "success") {
        toast({ title: result.message, variant: "success" });
      } else if (result.status === "error") {
        toast({ title: result.message, variant: "danger" });
      }

      return result;
    },
    initialPostReviewState,
  );

  return (
    <form action={formAction} className={ACTION_BUTTON_CLASSES}>
      <input type="hidden" name="id" value={postId} />
      <Button
        type="submit"
        loading={pending}
        className={ACTION_BUTTON_CLASSES}
      >
        {APPROVE_LABEL}
      </Button>
    </form>
  );
}

function DecisionHeader({ status }: { status: PostStatus }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-title-md text-foreground">{DECISION_TITLE}</h2>
      <span className="text-label-sm text-subtle-foreground">
        {POST_STATUS_LABELS[status]}
      </span>
    </div>
  );
}

type PostReviewActionsProps = {
  postId: number;
  status: PostStatus;
};

export default function PostReviewActions({
  postId,
  status,
}: PostReviewActionsProps) {
  const [activeDialog, setActiveDialog] = useState<ReviewReasonDecision | null>(
    null,
  );

  if (status === PostStatus.PENDING) {
    return (
      <section aria-label={DECISION_TITLE} className={CARD_CLASSES}>
        <DecisionHeader status={status} />

        <div className={ACTIONS_ROW_CLASSES}>
          <ApprovePostForm postId={postId} />
          <Button
            variant="outline"
            className={cn(DANGER_TRIGGER_CLASSES, ACTION_BUTTON_CLASSES)}
            onClick={() => setActiveDialog("reject")}
          >
            {REJECT_LABEL}
          </Button>

          {activeDialog === "reject" ? (
            <ReviewReasonDialog
              open
              onClose={() => setActiveDialog(null)}
              postId={postId}
              decision="reject"
            />
          ) : null}
        </div>
      </section>
    );
  }

  if (status === PostStatus.PUBLISHED) {
    return (
      <section aria-label={DECISION_TITLE} className={CARD_CLASSES}>
        <DecisionHeader status={status} />

        <div className={ACTIONS_ROW_CLASSES}>
          <Button
            variant="outline"
            className={cn(DANGER_TRIGGER_CLASSES, ACTION_BUTTON_CLASSES)}
            onClick={() => setActiveDialog("takedown")}
          >
            {TAKEDOWN_LABEL}
          </Button>

          {activeDialog === "takedown" ? (
            <ReviewReasonDialog
              open
              onClose={() => setActiveDialog(null)}
              postId={postId}
              decision="takedown"
            />
          ) : null}
        </div>
      </section>
    );
  }

  return null;
}
