import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ButtonLink } from "@/src/components/common/Button";
import PostForm from "@/src/components/dashboard/posts/post-form";
import PostFormNotice from "@/src/components/dashboard/posts/post-form-notice";
import PostFormSkeleton from "@/src/components/dashboard/posts/post-form-skeleton";
import PageHeader from "@/src/components/ui/page-header";
import { PostStatus } from "@/src/generated/prisma/enums";
import { POSTS_PATH } from "@/src/lib/constants/post-routes.constants";
import { requirePermission } from "@/src/lib/dal";
import { getOwnPostForEdit } from "@/src/lib/db/posts";
import { canAuthorEdit } from "@/src/lib/post-status";
import { getPostFormContext } from "@/src/lib/post-form-context";
import { postIdSchema } from "@/src/lib/validations/post.schema";

type EditPostPageProps = {
  params: Promise<{ id: string }>;
};

const BACK_LINK = (
  <ButtonLink href={POSTS_PATH} variant="ghost">
    بازگشت به مقاله‌ها
  </ButtonLink>
);

export default function EditPostPage({ params }: EditPostPageProps) {
  return (
    <div className="mx-auto flex w-full max-w-dashboard flex-col gap-section-dashboard px-gutter-dashboard py-6">
      <Suspense fallback={<PostFormSkeleton />}>
        <EditPostContent params={params} />
      </Suspense>
    </div>
  );
}

async function EditPostContent({ params }: EditPostPageProps) {
  const session = await requirePermission({ post: ["update-own"] });

  const { id } = await params;
  const parsedId = postIdSchema.safeParse(id);
  if (!parsedId.success) notFound();

  const post = await getOwnPostForEdit(session.user.id, parsedId.data);
  if (!post) notFound();

  if (!canAuthorEdit(post.status)) {
    return (
      <>
        <PageHeader
          title="ویرایش مقاله"
          description="تغییرات مقاله را ویرایش و ذخیره کنید."
          actions={BACK_LINK}
        />
        <PostFormNotice tone="info" title="مقاله بایگانی شده است">
          این مقاله بایگانی شده و قابل ویرایش نیست.
        </PostFormNotice>
        <div className="flex">
          <ButtonLink href={POSTS_PATH} variant="secondary">
            بازگشت به مقاله‌ها
          </ButtonLink>
        </div>
      </>
    );
  }

  const { options, cloudName, publishesImmediately } =
    await getPostFormContext();

  const rejectionReason = post.rejectionReason?.trim() ?? "";

  const rejectionNotice =
    post.status === PostStatus.REJECTED ? (
      <PostFormNotice tone="danger" title="مقاله ردشده است">
        {rejectionReason === "" ? "دلیلی ثبت نشده است." : post.rejectionReason}
      </PostFormNotice>
    ) : null;

  const publishedNotice =
    post.status === PostStatus.PUBLISHED && !publishesImmediately ? (
      <PostFormNotice tone="warning" title="ویرایش مقاله‌ی منتشرشده">
        با ذخیره‌ی تغییرات، مقاله به حالت «در انتظار بررسی» برمی‌گردد و تا تأیید
        دوباره نمایش داده نمی‌شود.
      </PostFormNotice>
    ) : null;

  const notices =
    rejectionNotice === null && publishedNotice === null ? undefined : (
      <>
        {rejectionNotice}
        {publishedNotice}
      </>
    );

  return (
    <PostForm
      mode="edit"
      post={post}
      options={options}
      cloudName={cloudName}
      publishesImmediately={publishesImmediately}
      notices={notices}
    />
  );
}
