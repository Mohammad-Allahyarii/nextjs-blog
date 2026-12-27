"use client";

import { useId, useState, type FormEvent } from "react";

import { Button } from "@/src/components/common/Button";
import Dialog from "@/src/components/ui/dialog";
import Textarea from "@/src/components/ui/textarea";
import { COMMENT_MODERATION_REASON_MAX } from "@/src/lib/constants/comment-moderation.constants";
import { toPersianDigits } from "@/src/lib/utils/digits.utils";

const REASON_LABEL = "دلیل (اختیاری)";
const REASON_HINT =
  "دلیل در اعلان برای نویسنده نمایش داده می‌شود. خالی گذاشتن آن مجاز است.";
const CANCEL_LABEL = "انصراف";
const CONFIRM_LABEL = "رد دیدگاه";

type ModerationReasonDialogProps = {
  open: boolean;
  onClose: () => void;
  /** How many comments this reason applies to. */
  count: number;
  pending: boolean;
  onConfirm: (reason: string | undefined) => void;
};

// Mounted only while open, so a previous reason can never leak into the next
// attempt.
export default function ModerationReasonDialog({
  open,
  onClose,
  count,
  pending,
  onConfirm,
}: ModerationReasonDialogProps) {
  const formId = useId();
  const [reason, setReason] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = reason.trim();
    onConfirm(trimmed === "" ? undefined : trimmed);
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="رد دیدگاه"
      description={
        count > 1
          ? `${toPersianDigits(String(count))} دیدگاه با همین دلیل رد می‌شوند.`
          : REASON_HINT
      }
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
            {CONFIRM_LABEL}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Textarea
          name="reason"
          label={REASON_LABEL}
          hint={
            count > 1
              ? REASON_HINT
              : `${REASON_HINT} حداکثر ${toPersianDigits(String(COMMENT_MODERATION_REASON_MAX))} نویسه.`
          }
          rows={4}
          maxLength={COMMENT_MODERATION_REASON_MAX}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </form>
    </Dialog>
  );
}
