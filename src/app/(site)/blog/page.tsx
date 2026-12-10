import type { Metadata } from "next";
import { Suspense } from "react";

import { BlogListSkeleton } from "@/src/components/blog/blog-skeletons";
import PostCard from "@/src/components/blog/post-card";
import EmptyState from "@/src/components/ui/empty-state";
import PageHeader from "@/src/components/ui/page-header";
import Pagination from "@/src/components/ui/pagination";
import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";
import { getPublishedPostsPage } from "@/src/lib/cache/public-posts.cache";
import { getCloudinaryCloudName } from "@/src/lib/utils/cloudinary.utils";
import { publicPostListParamsSchema } from "@/src/lib/validations/public-post.schema";

export const metadata: Metadata = {
  title: "مقاله‌ها",
  description: "آخرین نوشته‌های منتشرشده.",
  // The page number is a view of one list, so every page points at the clean
  // URL and the crawler indexes the canonical list only once.
  alternates: { canonical: BLOG_PATH },
};

type BlogPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

// The page number is the only query parameter, so it only appears when it matters.
function buildPageHref(page: number): string {
  return page > 1 ? `${BLOG_PATH}?page=${page}` : BLOG_PATH;
}

export default function BlogPage({ searchParams }: BlogPageProps) {
  return (
    <div className="mx-auto flex w-full max-w-canvas flex-col gap-section px-gutter py-section">
      <PageHeader title="مقاله‌ها" description="آخرین نوشته‌های منتشرشده." />
      <Suspense fallback={<BlogListSkeleton />}>
        <BlogListContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function BlogListContent({ searchParams }: BlogPageProps) {
  // Every value falls back to a safe default, so a hand-written URL cannot throw.
  const params = publicPostListParamsSchema.parse(await searchParams);
  const result = await getPublishedPostsPage(params.page);
  const cloudName = getCloudinaryCloudName();

  if (result.total === 0) {
    return (
      <EmptyState
        title="هنوز مقاله‌ای منتشر نشده است."
        description="به‌زودی نوشته‌های جدید اینجا قرار می‌گیرند."
      />
    );
  }

  return (
    <>
      <ul className="grid gap-grid sm:grid-cols-2 lg:grid-cols-3">
        {result.items.map((post) => (
          <li key={post.id}>
            <PostCard post={post} cloudName={cloudName} headingLevel="h2" />
          </li>
        ))}
      </ul>

      {result.pageCount > 1 ? (
        <Pagination
          page={result.page}
          pageCount={result.pageCount}
          getHref={buildPageHref}
        />
      ) : null}
    </>
  );
}
