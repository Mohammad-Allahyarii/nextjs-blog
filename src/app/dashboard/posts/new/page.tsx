import { Suspense } from "react";

import PostForm from "@/src/components/dashboard/posts/post-form";
import PostFormSkeleton from "@/src/components/dashboard/posts/post-form-skeleton";
import { requirePermission } from "@/src/lib/dal";
import { getPostFormContext } from "@/src/lib/post-form-context";

export default function NewPostPage() {
  return (
    <div className="mx-auto flex w-full max-w-dashboard flex-col gap-section-dashboard px-gutter-dashboard py-6">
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
