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
import { findPublicCategory } from "@/src/lib/utils/public-categories.utils";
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

  // The slug is checked against the short cached list first, so a random value
  // never creates a cache entry of its own.
  let categorySlug: string | null = null;
  if (params.category !== undefined) {
    const categories = await getCachedPublicCategories();
    const category = findPublicCategory(categories, params.category);
    if (category === null) notFound();

    categorySlug = category.slug;
  }

  const result = await getPublishedPostsPage(params.page, categorySlug);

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
        <BlogPagination
          page={result.page}
          pageCount={result.pageCount}
          categorySlug={categorySlug}
        />
      ) : null}
    </>
  );
}
