"use client";

import { useActionState, useState } from "react";

import { deletePostAction } from "@/src/app/dashboard/posts/actions";
import { Button, ButtonLink } from "@/src/components/common/Button";
import ConfirmDialog from "@/src/components/ui/confirm-dialog";
import { useToast } from "@/src/components/ui/toast";
import { getEditPostPath } from "@/src/lib/constants/post-routes.constants";
import type { PostDeleteState } from "@/src/lib/types/post.types";

const initialDeleteState: PostDeleteState = { status: "idle" };

type PostRowActionsProps = {
  id: string;
  title: string;
};

type DeletePostDialogProps = PostRowActionsProps & {
  onClose: () => void;
};

function DeletePostDialog({ id, title, onClose }: DeletePostDialogProps) {
  const { toast } = useToast();

  const [, formAction, pending] = useActionState(
    async (previous: PostDeleteState, formData: FormData) => {
      // ConfirmDialog only renders its own hidden fields, so the row id is
      // added here instead of changing the primitive.
      formData.set("id", id);

      const result = await deletePostAction(previous, formData);

      if (result.status === "success") {
        toast({ title: result.message, variant: "success" });
        onClose();
      } else if (result.status === "error") {
        toast({ title: result.message, variant: "danger" });
      }

      return result;
    },
    initialDeleteState,
  );

  return (
    <ConfirmDialog
      open
      onClose={onClose}
      title="حذف مقاله"
      description={`مقاله‌ی «${title}» برای همیشه حذف می‌شود. این کار قابل بازگشت نیست.`}
      confirmLabel="حذف"
      cancelLabel="انصراف"
      variant="danger"
      action={formAction}
      pending={pending}
    />
  );
}

export default function PostRowActions({ id, title }: PostRowActionsProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="inline-flex items-center gap-2">
      <ButtonLink href={getEditPostPath(id)} variant="link">
        ویرایش
      </ButtonLink>

      <Button
        size="sm"
        variant="ghost"
        className="text-danger hover:bg-danger-soft hover:text-danger"
        onClick={() => setOpen(true)}
      >
        حذف
      </Button>

      {/* Mounted only while open, so a previous error can never leak in. */}
      {open ? (
        <DeletePostDialog
          id={id}
          title={title}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </div>
  );
}
