import Pagination from "@/src/components/ui/pagination";
import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";

type BlogPaginationProps = {
  page: number;
  pageCount: number;
  categorySlug?: string | null;
};

// A parameter only appears when it changes the list, so page 1 of the whole list
// keeps the clean address.
function getPageHref(page: number, categorySlug: string): string {
  const params = new URLSearchParams();

  if (categorySlug !== "") params.set("category", categorySlug);
  if (page > 1) params.set("page", String(page));

  const query = params.toString();

  return query === "" ? BLOG_PATH : `${BLOG_PATH}?${query}`;
}

export default function BlogPagination({
  page,
  pageCount,
  categorySlug = null,
}: BlogPaginationProps) {
  const slug = categorySlug ?? "";

  // The shared pagination already handles links, aria-current, disabled states
  // and the ellipsis, so it only needs the URLs of this route.
  return (
    <Pagination
      page={page}
      pageCount={pageCount}
      getHref={(target) => getPageHref(target, slug)}
      className="pt-4"
    />
  );
}
