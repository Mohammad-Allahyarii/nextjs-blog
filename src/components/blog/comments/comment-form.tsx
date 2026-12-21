"use client";

import { useState, useTransition, type FormEvent } from "react";

import { createComment } from "@/src/app/(site)/blog/actions";
import { Button } from "@/src/components/common/Button";
import Textarea from "@/src/components/ui/textarea";
import { useToast } from "@/src/components/ui/toast";
import { COMMENT_BODY } from "@/src/lib/constants/comments.constants";
import type {
  CommentErrorCode,
  CommentNodeDto,
} from "@/src/lib/types/comment.types";

const ERROR_MESSAGES: Record<CommentErrorCode, string> = {
  unauthenticated: "برای نوشتن دیدگاه وارد حساب کاربری شوید.",
  banned: "حساب شما بن است و نمی‌توانید دیدگاه بنویسید.",
  validation: "متن دیدگاه معتبر نیست. تعداد نویسه‌ها را بررسی کنید.",
  not_found: "مقاله پیدا نشد.",
  invalid_parent: "پاسخ به این دیدگاه ممکن نیست. صفحه را دوباره باز کنید.",
  rate_limited:
    "تعداد دیدگاه‌های شما زیاد است. چند دقیقه بعد دوباره تلاش کنید.",
  generic: "ثبت دیدگاه انجام نشد. لطفاً دوباره تلاش کنید.",
};

const PENDING_MESSAGE = "دیدگاه شما ثبت شد و پس از تأیید نمایش داده می‌شود.";
const APPROVED_MESSAGE = "دیدگاه شما ثبت شد.";

type CommentFormProps = {
  postId: number;
  parentId?: number;
  onSuccess?: () => void;
  /**
   * The action answers with the thread it touched, so the list patches that one
   * thread and keeps every page the reader already loaded.
   */
  onCreated?: (commentId: number, thread: CommentNodeDto | null) => void;
};

export default function CommentForm({
  postId,
  parentId,
  onSuccess,
  onCreated,
}: CommentFormProps) {
  const { toast } = useToast();
  const [body, setBody] = useState("");
  const [pending, startTransition] = useTransition();
  const isReply = parentId !== undefined;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // The action is dispatched by hand so a failed submit keeps the typed text.
    event.preventDefault();
    if (pending) return;

    startTransition(async () => {
      const result = await createComment({ postId, parentId, body });

      if (!result.ok) {
        toast({ title: ERROR_MESSAGES[result.error], variant: "danger" });
        return;
      }

      toast({
        title: result.status === "PENDING" ? PENDING_MESSAGE : APPROVED_MESSAGE,
        variant: "success",
      });
      setBody("");
      onSuccess?.();
      onCreated?.(result.commentId, result.thread);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <Textarea
        name="body"
        rows={isReply ? 3 : 4}
        label={isReply ? "پاسخ شما" : "دیدگاه شما"}
        value={body}
        maxLength={COMMENT_BODY.max}
        onChange={(event) => setBody(event.target.value)}
        hint="دست‌کم ۲ نویسه و حداکثر ۲۰۰۰ نویسه."
      />

      <div className="flex justify-end">
        <Button
          type="submit"
          size="md"
          loading={pending}
          className="w-full sm:w-auto"
        >
          {isReply ? "ثبت پاسخ" : "ثبت دیدگاه"}
        </Button>
      </div>
    </form>
  );
}
