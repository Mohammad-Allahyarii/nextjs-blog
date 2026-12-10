import Pagination from "@/src/components/ui/pagination";
import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";

type BlogPaginationProps = {
  page: number;
  pageCount: number;
};

// The page number is the only query parameter, so it only appears when it matters.
function getPageHref(page: number): string {
  return page > 1 ? `${BLOG_PATH}?page=${page}` : BLOG_PATH;
}

export default function BlogPagination({
  page,
  pageCount,
}: BlogPaginationProps) {
  // The shared pagination already handles links, aria-current, disabled states
  // and the ellipsis, so it only needs the URLs of this route.
  return (
    <Pagination
      page={page}
      pageCount={pageCount}
      getHref={getPageHref}
      className="pt-4"
    />
  );
}
