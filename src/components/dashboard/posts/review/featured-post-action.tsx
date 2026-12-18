"use client";

import { useActionState } from "react";

import {
  setFeaturedPostAction,
  unsetFeaturedPostAction,
} from "@/src/app/dashboard/admin/posts/actions";
import { Button } from "@/src/components/common/Button";
import StarIcon from "@/src/components/icons/star-icon";
import { useToast } from "@/src/components/ui/toast";
import {
  initialFeaturedPostState,
  type FeaturedPostState,
} from "@/src/lib/types/post-review.types";

const SET_LABEL = "انتخاب به‌عنوان ویژه";
const UNSET_LABEL = "حذف از ویژه";

type FeaturedPostActionProps = {
  postId: number;
  featured: boolean;
  className?: string;
};

export default function FeaturedPostAction({
  postId,
  featured,
  className,
}: FeaturedPostActionProps) {
  const { toast } = useToast();

  const [, formAction, pending] = useActionState(
    async (previous: FeaturedPostState, formData: FormData) => {
      const action = featured ? unsetFeaturedPostAction : setFeaturedPostAction;
      const result = await action(previous, formData);

      if (result.status === "success") {
        toast({ title: result.message, variant: "success" });
      } else if (result.status === "error") {
        toast({ title: result.message, variant: "danger" });
      }

      return result;
    },
    initialFeaturedPostState,
  );

  return (
    <form action={formAction} className={className}>
      <input type="hidden" name="id" value={postId} />
      <Button
        type="submit"
        size="sm"
        variant="ghost"
        loading={pending}
        className="w-full"
      >
        <StarIcon className="size-4" />
        {featured ? UNSET_LABEL : SET_LABEL}
      </Button>
    </form>
  );
}
