import Pagination from "@/src/components/ui/pagination";
import { PUBLIC_POSTS_PAGE_SIZE } from "@/src/lib/constants/public-post.constants";
import { getSearchHref } from "@/src/lib/utils/search.utils";

type SearchPaginationProps = {
  query: string;
  page: number;
  pageCount: number;
  total?: number;
};

/** The shared pagination, wired to the search address of every page. */
export default function SearchPagination({
  query,
  page,
  pageCount,
  total,
}: SearchPaginationProps) {
  return (
    <Pagination
      label="صفحه‌بندی نتایج جستجو"
      page={page}
      pageCount={pageCount}
      total={total}
      pageSize={PUBLIC_POSTS_PAGE_SIZE}
      itemLabel="مقاله"
      getHref={(target) => getSearchHref(query, target)}
      className="mx-auto w-full max-w-4xl border-t border-border pt-6"
    />
  );
}
