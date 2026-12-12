import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import BlogEmptyState from "@/src/components/blog/blog-empty-state";
import BlogFilters from "@/src/components/blog/blog-filters";
import BlogPageHeader from "@/src/components/blog/blog-page-header";
import BlogPagination from "@/src/components/blog/blog-pagination";
import { BlogListSkeleton } from "@/src/components/blog/blog-skeletons";
import PostGrid from "@/src/components/blog/post-grid";
import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";
import {
  getCachedPublicCategories,
  getPublishedPostsPage,
} from "@/src/lib/cache/public-posts.cache";
import { getCloudinaryCloudName } from "@/src/lib/utils/cloudinary.utils";
import {
  buildFilterChips,
  findPublicCategory,
} from "@/src/lib/utils/public-categories.utils";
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

export default async function BlogPage({ searchParams }: BlogPageProps) {
  // The filter is only known after searchParams resolve, so the shell shows the
  // cached chips with nothing active and the content replaces them.
  const fallbackChips = buildFilterChips(await getCachedPublicCategories(), null);

  return (
    <div className="mx-auto flex w-full max-w-canvas flex-col gap-section px-gutter py-section">
      <BlogPageHeader />
      <Suspense
        fallback={
          <>
            <BlogFilters chips={fallbackChips} />
            <BlogListSkeleton />
          </>
        }
      >
        <BlogListContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function BlogListContent({ searchParams }: BlogPageProps) {
  // Every value falls back to a safe default, so a hand-written URL cannot throw.
  const params = publicPostListParamsSchema.parse(await searchParams);
  const categories = await getCachedPublicCategories();

  // The slug is checked against the short cached list first, so a random value
  // never creates a cache entry of its own.
  let categorySlug: string | null = null;
  if (params.category !== undefined) {
    const category = findPublicCategory(categories, params.category);
    if (category === null) notFound();

    categorySlug = category.slug;
  }

  const filters = (
    <BlogFilters chips={buildFilterChips(categories, categorySlug)} />
  );
  const result = await getPublishedPostsPage(params.page, categorySlug);

  if (result.total === 0) {
    return (
      <>
        {filters}
        <BlogEmptyState />
      </>
    );
  }

  return (
    <>
      {filters}
      <PostGrid
        posts={result.items}
        cloudName={getCloudinaryCloudName()}
      />
      {result.pageCount > 1 ? (
        <BlogPagination
          page={result.page}
          pageCount={result.pageCount}
          categorySlug={categorySlug}
        />
      ) : null}
    </>
  );
}
