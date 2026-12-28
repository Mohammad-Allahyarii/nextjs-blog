import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ButtonLink } from "@/src/components/common/Button";
import PostReviewActions from "@/src/components/dashboard/posts/review/post-review-actions";
import StaffPostDetail from "@/src/components/dashboard/posts/review/staff-post-detail";
import StaffPostDetailSkeleton from "@/src/components/dashboard/posts/review/staff-post-detail-skeleton";
import PageHeader from "@/src/components/ui/page-header";
import { STAFF_POSTS_PATH } from "@/src/lib/constants/staff-post-routes.constants";
import { requirePermission } from "@/src/lib/dal";
import { getStaffPostForReview } from "@/src/lib/db/staff-posts";
import { getCloudinaryCloudName } from "@/src/lib/utils/cloudinary.utils";
import { postIdSchema } from "@/src/lib/validations/post.schema";

type StaffPostDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default function StaffPostDetailPage({
  params,
}: StaffPostDetailPageProps) {
  return (
    <div className="mx-auto flex w-full max-w-dashboard flex-col gap-section-dashboard px-gutter-dashboard py-6">
      <Suspense fallback={<StaffPostDetailSkeleton />}>
        <StaffPostDetailContent params={params} />
      </Suspense>
    </div>
  );
}

async function StaffPostDetailContent({ params }: StaffPostDetailPageProps) {
  const session = await requirePermission({ post: ["review"] });

  const { id } = await params;
  const parsedId = postIdSchema.safeParse(id);
  if (!parsedId.success) notFound();

  const post = await getStaffPostForReview(parsedId.data);
  if (!post) notFound();

  const cloudName = getCloudinaryCloudName();
  const isOwnPost = post.authorId === session.user.id;

  return (
    <>
      <PageHeader
        title={post.title}
        actions={
          <ButtonLink href={STAFF_POSTS_PATH} variant="ghost">
            بازگشت به مقاله‌ها
          </ButtonLink>
        }
      />

      <StaffPostDetail
        post={post}
        cloudName={cloudName}
        isOwnPost={isOwnPost}
      />

      {isOwnPost ? null : (
        <PostReviewActions postId={post.id} status={post.status} />
      )}
    </>
  );
}
