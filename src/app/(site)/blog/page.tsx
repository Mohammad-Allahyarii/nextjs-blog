import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import BlogEmptyState from "@/src/components/blog/blog-empty-state";
import BlogFilters from "@/src/components/blog/blog-filters";
import BlogPageHeader from "@/src/components/blog/blog-page-header";
import BlogPagination from "@/src/components/blog/blog-pagination";
import BlogSearchSummary from "@/src/components/blog/blog-search-summary";
import BlogTagChip from "@/src/components/blog/blog-tag-chip";
import { BlogListSkeleton } from "@/src/components/blog/blog-skeletons";
import BlogTagFilter from "@/src/components/blog/blog-tag-filter";
import PostGrid from "@/src/components/blog/post-grid";
import { ButtonLink } from "@/src/components/common/Button";
import EmptyState from "@/src/components/ui/empty-state";
import { loadBlogSearchPage } from "@/src/lib/blog-search";
import {
  BLOG_PATH,
  getBlogTagPath,
} from "@/src/lib/constants/blog-routes.constants";
import { SEARCH_SUGGESTED_TAG_LIMIT } from "@/src/lib/constants/public-post.constants";
import { RATE_LIMITED_MESSAGE } from "@/src/lib/constants/rate-limit.constants";
import {
  getCachedPublicCategories,
  getCachedPublicTags,
  getPublishedPostsPage,
} from "@/src/lib/cache/public-posts.cache";
import { getCloudinaryCloudName } from "@/src/lib/utils/cloudinary.utils";
import {
  buildFilterChips,
  findPublicCategory,
} from "@/src/lib/utils/public-categories.utils";
import {
  getSearchWords,
  resolvePublicPostListFilter,
} from "@/src/lib/utils/public-search.utils";
import {
  resolvePublicTag,
  selectSuggestedTags,
} from "@/src/lib/utils/public-tags.utils";
import { getClientIp } from "@/src/lib/utils/request-ip";
import {
  publicPostListParamsSchema,
  publicTagKeySchema,
} from "@/src/lib/validations/public-post.schema";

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
    <div className="mx-auto flex w-full max-w-canvas flex-col gap-0 px-gutter py-section">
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
  const filter = resolvePublicPostListFilter(params);

  // A search replaces every other filter, so the chips stay untagged and the
  // tag and the category of the same address are ignored.
  if (filter.kind === "search") {
    return <BlogSearchContent page={params.page} query={filter.query} />;
  }

  const categories = await getCachedPublicCategories();

  // The key is checked against the short cached tag list first, so a random
  // value never creates a cache entry of its own.
  let tagName: string | null = null;
  let tagKey: string | null = null;

  if (filter.kind === "tag") {
    const parsedKey = publicTagKeySchema.safeParse(filter.key);
    if (!parsedKey.success) notFound();

    const resolved = resolvePublicTag(await getCachedPublicTags(), parsedKey.data);
    if (resolved === null) notFound();
    if (resolved.redirectKey !== null) redirect(getBlogTagPath(resolved.redirectKey));

    tagName = resolved.tag.name;
    tagKey = resolved.tag.slug;
  }

  // A tag in the address replaces the category: the chips never mix the two.
  let categorySlug: string | null = null;
  if (tagKey === null && filter.kind === "category") {
    const category = findPublicCategory(categories, filter.key);
    if (category === null) notFound();

    categorySlug = category.slug;
  }

  const tagFilter = tagName === null ? null : <BlogTagFilter name={tagName} />;
  const filters = (
    <BlogFilters chips={buildFilterChips(categories, categorySlug)} />
  );
  const result = await getPublishedPostsPage(params.page, categorySlug, tagKey);

  if (result.total === 0) {
    return (
      <>
        {tagFilter}
        {filters}
        <BlogEmptyState />
      </>
    );
  }

  return (
    <>
      {tagFilter}
      {filters}
      <PostGrid
        posts={result.items}
        cloudName={getCloudinaryCloudName()}
      />
      {result.pageCount > 1 ? (
        <BlogPagination
          page={result.page}
          pageCount={result.pageCount}
          total={result.total}
          categorySlug={categorySlug}
          tagSlug={tagKey}
        />
      ) : null}
    </>
  );
}

type BlogSearchContentProps = {
  page: number;
  query: string;
};

// The search read is never cached, so this block is a separate server read that
// also carries the address limit.
async function BlogSearchContent({ page, query }: BlogSearchContentProps) {
  // The search box keeps the query, and the chips are hidden: one search is one
  // filter, and a category link would drop the words.
  const filters = (
    <BlogFilters chips={[]} query={query} showCategories={false} />
  );

  const search = await loadBlogSearchPage({
    page,
    words: getSearchWords(query),
    ip: await getClientIp(),
  });

  if (search.status === "rate_limited") {
    return (
      <>
        {filters}
        <EmptyState
          title="کمی صبر کنید"
          description={RATE_LIMITED_MESSAGE}
        />
      </>
    );
  }

  const summary = (
    <BlogSearchSummary query={query} total={search.result.total} />
  );

  if (search.result.total === 0) {
    const suggestedTags = selectSuggestedTags(
      await getCachedPublicTags(),
      SEARCH_SUGGESTED_TAG_LIMIT,
    );

    return (
      <>
        {filters}
        {summary}
        <EmptyState
          title="مقاله‌ای با این عبارت پیدا نشد."
          description="عبارت دیگری را جستجو کنید."
          action={
            <div className="flex flex-col items-center gap-4">
              <ButtonLink href={BLOG_PATH} variant="outline" size="sm">
                دیدن همه‌ی مقاله‌ها
              </ButtonLink>
              {suggestedTags.length > 0 ? (
                <ul className="flex flex-wrap justify-center gap-2">
                  {suggestedTags.map((tag) => (
                    <li key={tag.slug}>
                      <BlogTagChip name={tag.name} slug={tag.slug} />
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          }
        />
      </>
    );
  }

  return (
    <>
      {filters}
      {summary}
      <PostGrid
        posts={search.result.items}
        cloudName={getCloudinaryCloudName()}
      />
      {search.result.pageCount > 1 ? (
        <BlogPagination
          page={search.result.page}
          pageCount={search.result.pageCount}
          total={search.result.total}
          searchQuery={query}
        />
      ) : null}
    </>
  );
}
