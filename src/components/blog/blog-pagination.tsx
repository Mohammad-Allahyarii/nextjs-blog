import Pagination from "@/src/components/ui/pagination";
import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";
import { PUBLIC_POSTS_PAGE_SIZE } from "@/src/lib/constants/public-post.constants";

type BlogPaginationProps = {
  page: number;
  pageCount: number;
  /** Total number of posts in the current filter; enables the range text. */
  total?: number;
  categorySlug?: string | null;
  tagSlug?: string | null;
  searchQuery?: string | null;
};

// A parameter only appears when it changes the list, so page 1 of the whole list
// keeps the clean address. A filter is carried on its own, without the ones the
// page ignored.
function getPageHref(
  page: number,
  categorySlug: string | null,
  tagSlug: string | null,
  searchQuery: string | null,
): string {
  const params = new URLSearchParams();

  if (searchQuery !== null) {
    params.set("q", searchQuery);
  } else if (tagSlug !== null) {
    params.set("tag", tagSlug);
  } else if (categorySlug !== null) {
    params.set("category", categorySlug);
  }

  if (page > 1) params.set("page", String(page));

  const query = params.toString();

  return query === "" ? BLOG_PATH : `${BLOG_PATH}?${query}`;
}

export default function BlogPagination({
  page,
  pageCount,
  total,
  categorySlug = null,
  tagSlug = null,
  searchQuery = null,
}: BlogPaginationProps) {
  // The shared pagination already handles links, aria-current, disabled states
  // and the ellipsis, so it only needs the URLs of this route.
  return (
    <Pagination
      page={page}
      pageCount={pageCount}
      total={total}
      pageSize={PUBLIC_POSTS_PAGE_SIZE}
      itemLabel="مقاله"
      getHref={(target) =>
        getPageHref(target, categorySlug, tagSlug, searchQuery)
      }
      className="border-t border-border pt-6"
    />
  );
}
