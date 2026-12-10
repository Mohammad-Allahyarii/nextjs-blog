import type { Metadata } from "next";
import { Suspense } from "react";

import BlogEmptyState from "@/src/components/blog/blog-empty-state";
import BlogFilters from "@/src/components/blog/blog-filters";
import BlogPageHeader from "@/src/components/blog/blog-page-header";
import BlogPagination from "@/src/components/blog/blog-pagination";
import { BlogListSkeleton } from "@/src/components/blog/blog-skeletons";
import PostGrid from "@/src/components/blog/post-grid";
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

export default function BlogPage({ searchParams }: BlogPageProps) {
  return (
    <div className="mx-auto flex w-full max-w-canvas flex-col gap-section px-gutter py-section">
      <BlogPageHeader />
      <BlogFilters />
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

  if (result.total === 0) {
    return <BlogEmptyState />;
  }

  return (
    <>
      <PostGrid
        posts={result.items}
        cloudName={getCloudinaryCloudName()}
      />
      {result.pageCount > 1 ? (
        <BlogPagination page={result.page} pageCount={result.pageCount} />
      ) : null}
    </>
  );
}
