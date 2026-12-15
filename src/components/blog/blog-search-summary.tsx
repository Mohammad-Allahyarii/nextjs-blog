import { toPersianDigits } from "@/src/lib/utils/digits.utils";

const HEADING_ID = "blog-search-heading";

type BlogSearchSummaryProps = {
  /** The query of the current address, already trimmed by the schema. */
  query: string;
  total: number;
};

/** The heading of a search result list, with the count of the found posts. */
export default function BlogSearchSummary({
  query,
  total,
}: BlogSearchSummaryProps) {
  return (
    <section aria-labelledby={HEADING_ID} className="flex flex-col gap-1">
      <h2
        id={HEADING_ID}
        className="text-headline-sm text-foreground md:text-headline-md"
      >
        {`نتایج برای «${query}»`}
      </h2>
      <p className="text-body-sm text-muted-foreground">
        {toPersianDigits(String(total))} مقاله پیدا شد
      </p>
    </section>
  );
}
