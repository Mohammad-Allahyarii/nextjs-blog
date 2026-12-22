import BlogSearchBox from "@/src/components/blog/blog-search-box";
import { SITE_NAME } from "@/src/lib/constants/site.constants";
import { toPersianDigits } from "@/src/lib/utils/digits.utils";

type SearchHeaderProps = {
  /** The applied term; omitted until a real search is present. */
  query?: string;
  /** The number of results; omitted while the search is not counted. */
  total?: number;
};

/** The page heading, the large search field and the polite result count. */
export default function SearchHeader({ query, total }: SearchHeaderProps) {
  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <h1 className="text-label-md text-subtle-foreground">
        جستجو در {SITE_NAME}
      </h1>

      {/* Keyed by the term, so a new address mounts a field with the new words. */}
      <BlogSearchBox key={query ?? ""} query={query} variant="page" />

      {query !== undefined && total !== undefined ? (
        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="text-body-md text-muted-foreground tabular-nums"
        >
          <strong className="font-semibold text-foreground">
            {toPersianDigits(String(total))} نتیجه
          </strong>{" "}
          برای «{query}» یافت شد
        </p>
      ) : null}
    </section>
  );
}
