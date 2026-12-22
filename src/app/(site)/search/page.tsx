import type { Metadata } from "next";
import { Suspense } from "react";

import BlogEmptyState from "@/src/components/blog/blog-empty-state";
import { SearchPageSkeleton } from "@/src/components/blog/blog-skeletons";
import SearchEmptyState from "@/src/components/blog/search-empty-state";
import SearchHeader from "@/src/components/blog/search-header";
import SearchPagination from "@/src/components/blog/search-pagination";
import SearchResults from "@/src/components/blog/search-results";
import { loadBlogSearchPage } from "@/src/lib/blog-search";
import { getCachedPublicTags } from "@/src/lib/cache/public-posts.cache";
import { SEARCH_SUGGESTED_TAG_LIMIT } from "@/src/lib/constants/public-post.constants";
import { RATE_LIMITED_MESSAGE } from "@/src/lib/constants/rate-limit.constants";
import { SITE_NAME } from "@/src/lib/constants/site.constants";
import { getCloudinaryCloudName } from "@/src/lib/utils/cloudinary.utils";
import { getSearchWords } from "@/src/lib/utils/public-search.utils";
import { selectSuggestedTags } from "@/src/lib/utils/public-tags.utils";
import { getClientIp } from "@/src/lib/utils/request-ip";
import { publicPostListParamsSchema } from "@/src/lib/validations/public-post.schema";

const CONTENT_CLASS = "mx-auto flex w-full max-w-4xl flex-col gap-6 md:gap-8";

type SearchPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const params = publicPostListParamsSchema.parse(await searchParams);
  const query = params.q;

  return {
    title:
      query === undefined ? "جستجو" : `نتایج جستجو برای «${query}»`,
    description:
      query === undefined
        ? `جستجو در مقاله‌های ${SITE_NAME}`
        : `نتایج جستجو برای «${query}» در ${SITE_NAME}`,
    robots: { index: false, follow: true },
  };
}

export default function SearchPage({ searchParams }: SearchPageProps) {
  return (
    <div className="mx-auto flex w-full max-w-canvas flex-col px-gutter py-section">
      {/* searchParams is read inside the boundary, so the shell streams first. */}
      <Suspense fallback={<SearchPageSkeleton />}>
        <SearchContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SearchContent({ searchParams }: SearchPageProps) {
  const params = publicPostListParamsSchema.parse(await searchParams);

  // Without a usable term there is no search: the prompt state runs no query
  // and does not use the rate limit.
  if (params.q === undefined) {
    return (
      <div className={CONTENT_CLASS}>
        <SearchHeader />
        <BlogEmptyState
          label="جستجو در مقاله‌ها"
          title="دنبال چه می‌گردی؟"
          description="عبارت مورد نظر را در کادر بالا بنویس تا در عنوان، برچسب و دسته‌بندی مقاله‌ها جستجو کنیم."
        />
      </div>
    );
  }

  const query = params.q;
  const words = getSearchWords(query);
  const search = await loadBlogSearchPage({
    page: params.page,
    words,
    ip: await getClientIp(),
  });

  if (search.status === "rate_limited") {
    return (
      <div className={CONTENT_CLASS}>
        <SearchHeader query={query} />
        <BlogEmptyState
          label="محدودیت تعداد جستجو"
          title="کمی صبر کنید"
          description={RATE_LIMITED_MESSAGE}
        />
      </div>
    );
  }

  const result = search.result;

  if (result.total === 0) {
    const suggestedTags = selectSuggestedTags(
      await getCachedPublicTags(),
      SEARCH_SUGGESTED_TAG_LIMIT,
    );

    return (
      <div className={CONTENT_CLASS}>
        <SearchHeader query={query} total={0} />
        <SearchEmptyState query={query} suggestedTags={suggestedTags} />
      </div>
    );
  }

  return (
    <div className={CONTENT_CLASS}>
      <SearchHeader query={query} total={result.total} />
      <SearchResults
        posts={result.items}
        words={words}
        cloudName={getCloudinaryCloudName()}
      />
      {result.pageCount > 1 ? (
        <SearchPagination
          query={query}
          page={result.page}
          pageCount={result.pageCount}
          total={result.total}
        />
      ) : null}
    </div>
  );
}
