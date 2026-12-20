import { Suspense } from "react";

import { ButtonLink } from "@/src/components/common/Button";
import PostList from "@/src/components/dashboard/posts/post-list";
import PostsContentSkeleton from "@/src/components/dashboard/posts/posts-content-skeleton";
import PostsToolbar from "@/src/components/dashboard/posts/posts-toolbar";
import EmptyState from "@/src/components/ui/empty-state";
import PageHeader from "@/src/components/ui/page-header";
import Pagination from "@/src/components/ui/pagination";
import { POSTS_PAGE_SIZE } from "@/src/lib/constants/post.constants";
import { NEW_POST_PATH } from "@/src/lib/constants/post-routes.constants";
import { requirePermission } from "@/src/lib/dal";
import { listOwnPosts } from "@/src/lib/db/posts";
import {
  postListParamsSchema,
  type PostListParams,
} from "@/src/lib/validations/post.schema";
import { getCloudinaryCloudName } from "@/src/lib/utils/cloudinary.utils";

type PostsPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

// Pagination must carry the filters; `page` only appears when it matters.
function buildHref(params: PostListParams) {
  return (page: number) => {
    const search = new URLSearchParams();

    if (params.q) search.set("q", params.q);
    if (params.status) search.set("status", params.status);
    if (page > 1) search.set("page", String(page));

    const query = search.toString();
    return query ? `?${query}` : "?";
  };
}

const PostsPage = ({ searchParams }: PostsPageProps) => {
  return (
    <div className="flex flex-col gap-section-dashboard px-gutter py-section-dashboard">
      <PageHeader
        title="پست‌های من"
        description="مقاله‌هایی که نوشته‌اید."
      />
      <Suspense fallback={<PostsContentSkeleton />}>
        <PostsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
};

async function PostsContent({ searchParams }: PostsPageProps) {
  // Layouts are not re-run on client navigation, so the page checks its own
  // permission as well.
  const session = await requirePermission({ post: ["create"] });

  // Every field falls back to a safe default, so this cannot throw on a
  // hand-written URL.
  const params = postListParamsSchema.parse(await searchParams);

  const cloudName = getCloudinaryCloudName();
  const result = await listOwnPosts({
    userId: session.user.id,
    q: params.q,
    status: params.status,
    page: params.page,
  });

  const hasFilter = params.q !== undefined || params.status !== undefined;

  return (
    <>
      {hasFilter || result.total > 0 ? (
        <PostsToolbar defaultQuery={params.q} defaultStatus={params.status} />
      ) : null}

      {result.total === 0 ? (
        hasFilter ? (
          <EmptyState
            title="مقاله‌ای پیدا نشد"
            description="فیلترها را تغییر دهید یا عبارت جستجو را ساده‌تر کنید."
          />
        ) : (
          <EmptyState
            title="هنوز مقاله‌ای ننوشته‌اید"
            description="اولین مقاله‌ی خود را بنویسید و با دیگران به اشتراک بگذارید."
            action={
              <ButtonLink href={NEW_POST_PATH}>نوشتن اولین مقاله</ButtonLink>
            }
          />
        )
      ) : (
        <PostList items={result.items} cloudName={cloudName} />
      )}

      {result.total > 0 ? (
        <Pagination
          page={result.page}
          pageCount={result.pageCount}
          total={result.total}
          pageSize={POSTS_PAGE_SIZE}
          itemLabel="مقاله"
          getHref={buildHref(params)}
        />
      ) : null}
    </>
  );
}

export default PostsPage;
