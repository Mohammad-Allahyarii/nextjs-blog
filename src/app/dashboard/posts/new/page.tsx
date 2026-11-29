import { Suspense } from "react";

import { ButtonLink } from "@/src/components/common/Button";
import PostForm from "@/src/components/dashboard/posts/post-form";
import PostFormSkeleton from "@/src/components/dashboard/posts/post-form-skeleton";
import PageHeader from "@/src/components/ui/page-header";
import { POSTS_PATH } from "@/src/lib/constants/post-routes.constants";
import { requirePermission } from "@/src/lib/dal";
import { getPostFormContext } from "@/src/lib/post-form-context";

export default function NewPostPage() {
  return (
    <div className="flex flex-col gap-section-dashboard px-gutter py-section-dashboard">
      <PageHeader
        title="نوشته‌ی جدید"
        description="مقاله‌ی خود را بنویسید و ذخیره یا منتشر کنید."
        actions={
          <ButtonLink href={POSTS_PATH} variant="ghost">
            بازگشت به مقاله‌ها
          </ButtonLink>
        }
      />
      <Suspense fallback={<PostFormSkeleton />}>
        <NewPostContent />
      </Suspense>
    </div>
  );
}

async function NewPostContent() {
  await requirePermission({ post: ["create"] });

  const { options, cloudName, publishesImmediately } =
    await getPostFormContext();

  return (
    <PostForm
      mode="create"
      options={options}
      cloudName={cloudName}
      publishesImmediately={publishesImmediately}
    />
  );
}
