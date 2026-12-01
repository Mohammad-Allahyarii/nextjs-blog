"use client";

import { useActionState, useState } from "react";

import { approvePostAction } from "@/src/app/dashboard/admin/posts/actions";
import ReviewReasonDialog, {
  type ReviewReasonDecision,
} from "@/src/components/dashboard/posts/review/review-reason-dialog";
import { Button } from "@/src/components/common/Button";
import { useToast } from "@/src/components/ui/toast";
import { PostStatus } from "@/src/generated/prisma/enums";
import {
  initialPostReviewState,
  type PostReviewState,
} from "@/src/lib/types/post-review.types";

const APPROVE_LABEL = "تأیید و انتشار";
const REJECT_LABEL = "رد مقاله";
const TAKEDOWN_LABEL = "خارج کردن از انتشار";

const DANGER_TRIGGER_CLASSES =
  "text-danger hover:bg-danger-soft hover:text-danger";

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
    <form action={formAction}>
      <input type="hidden" name="id" value={postId} />
      <Button type="submit" loading={pending}>
        {APPROVE_LABEL}
      </Button>
    </form>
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
      <div className="flex flex-wrap items-center gap-2">
        <ApprovePostForm postId={postId} />
        <Button
          variant="outline"
          className={DANGER_TRIGGER_CLASSES}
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
    );
  }

  if (status === PostStatus.PUBLISHED) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          className={DANGER_TRIGGER_CLASSES}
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
    );
  }

  return null;
}
