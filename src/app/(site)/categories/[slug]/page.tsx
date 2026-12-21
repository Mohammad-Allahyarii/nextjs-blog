import type { Metadata } from "next";
import { notFound } from "next/navigation";

import BlogEmptyState from "@/src/components/blog/blog-empty-state";
import CategoryHeader from "@/src/components/blog/category-header";
import CategoryPagination from "@/src/components/blog/category-pagination";
import CategoryTags from "@/src/components/blog/category-tags";
import PostGrid from "@/src/components/blog/post-grid";
import { getCategoryPath } from "@/src/lib/constants/blog-routes.constants";
import { CATEGORY_POPULAR_TAGS_LIMIT } from "@/src/lib/constants/public-post.constants";
import {
  getCachedPublicCategories,
  getCachedPublicTags,
  getPublishedPostsPage,
} from "@/src/lib/cache/public-posts.cache";
import type { PublicCategory } from "@/src/lib/types/public-category.types";
import { getCloudinaryCloudName } from "@/src/lib/utils/cloudinary.utils";
import { findPublicCategory } from "@/src/lib/utils/public-categories.utils";
import { selectSuggestedTags } from "@/src/lib/utils/public-tags.utils";
import { publicPostListParamsSchema } from "@/src/lib/validations/public-post.schema";
import { SITE_NAME } from "@/src/lib/constants/site.constants";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

async function findCategory(slug: string): Promise<PublicCategory | null> {
  return findPublicCategory(await getCachedPublicCategories(), slug);
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await findCategory(slug);
  if (category === null) return {};

  const description =
    category.description?.trim() ||
    `نوشته‌های دسته ${category.name} در ${SITE_NAME}.`;

  return {
    title: category.name,
    description,
    alternates: { canonical: getCategoryPath(category.slug) },
    openGraph: {
      type: "website",
      locale: "fa_IR",
      siteName: SITE_NAME,
      title: category.name,
      description,
      url: getCategoryPath(category.slug),
    },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  const category = await findCategory(slug);
  if (category === null) notFound();

  // Every value falls back to a safe default, so a hand-written URL cannot throw.
  const query = publicPostListParamsSchema.parse(await searchParams);
  const result = await getPublishedPostsPage(query.page, category.slug, null);
  const tags = selectSuggestedTags(
    await getCachedPublicTags(),
    CATEGORY_POPULAR_TAGS_LIMIT,
  );

  return (
    <div className="mx-auto flex w-full max-w-canvas flex-col gap-6 px-gutter py-section md:gap-8">
      <CategoryHeader category={category} />

      {/* The tags are the general suggested tags of the site; the project has
          no per-category tag data yet. */}
      <CategoryTags tags={tags} />

      {result.total === 0 ? (
        <BlogEmptyState
          title="هنوز نوشته‌ای در این دسته منتشر نشده است."
          description="به‌زودی نوشته‌های جدید این دسته اینجا قرار می‌گیرند."
        />
      ) : (
        <>
          <section aria-label="نوشته‌های این دسته">
            <PostGrid
              posts={result.items}
              cloudName={getCloudinaryCloudName()}
            />
          </section>

          {result.pageCount > 1 ? (
            <CategoryPagination
              slug={category.slug}
              page={result.page}
              pageCount={result.pageCount}
              total={result.total}
            />
          ) : null}
        </>
      )}
    </div>
  );
}
