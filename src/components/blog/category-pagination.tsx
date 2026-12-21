import Pagination from "@/src/components/ui/pagination";
import { getCategoryPath } from "@/src/lib/constants/blog-routes.constants";
import { PUBLIC_POSTS_PAGE_SIZE } from "@/src/lib/constants/public-post.constants";

type CategoryPaginationProps = {
  slug: string;
  page: number;
  pageCount: number;
  total: number;
};

/** Pagination of one category page; page 1 keeps the clean category address. */
export default function CategoryPagination({
  slug,
  page,
  pageCount,
  total,
}: CategoryPaginationProps) {
  const basePath = getCategoryPath(slug);

  return (
    <Pagination
      page={page}
      pageCount={pageCount}
      total={total}
      pageSize={PUBLIC_POSTS_PAGE_SIZE}
      itemLabel="نوشته"
      getHref={(target) =>
        target > 1 ? `${basePath}?page=${target}` : basePath
      }
      className="border-t border-border pt-6"
    />
  );
}
