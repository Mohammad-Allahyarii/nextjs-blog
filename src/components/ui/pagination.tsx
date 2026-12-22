import Link from "next/link";
import ChevronIcon from "@/src/components/icons/chevron-icon";
import { toPersianDigits } from "@/src/lib/utils/digits.utils";
import { cn } from "@/src/lib/utils/ui.utils";

type PaginationProps = {
  page: number;
  pageCount: number;
  getHref: (page: number) => string;
  /** Total number of items over all pages. Shows the range text with `pageSize`. */
  total?: number;
  /** Items per page. Shows the range text with `total`. */
  pageSize?: number;
  /** Plural noun at the end of the range, for example «مقاله». */
  itemLabel?: string;
  /** Accessible name of the navigation landmark. */
  label?: string;
  className?: string;
};

type PageItem = number | "ellipsis";

function buildPageItems(page: number, pageCount: number): PageItem[] {
  const candidates = [1, page - 1, page, page + 1, pageCount].filter(
    (value) => value >= 1 && value <= pageCount,
  );
  const unique = [...new Set(candidates)].sort((a, b) => a - b);

  return unique.flatMap((value, index): PageItem[] => {
    const previous = unique[index - 1];

    if (previous !== undefined && value - previous > 1) {
      return ["ellipsis", value];
    }

    return [value];
  });
}

function buildRangeText(
  page: number,
  total: number,
  pageSize: number,
  itemLabel: string | undefined,
): string {
  const first = Math.min((page - 1) * pageSize + 1, total);
  const last = Math.min(page * pageSize, total);
  const range = `نمایش ${toPersianDigits(String(first))} تا ${toPersianDigits(String(last))} از ${toPersianDigits(String(total))}`;

  return itemLabel === undefined ? range : `${range} ${itemLabel}`;
}

const itemBase =
  "inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-control border px-3 text-label-md motion-fast focus-ring sm:h-10 sm:min-w-10";
const itemIdle =
  "border-border bg-surface text-muted-foreground hover:border-border-strong hover:bg-surface-muted hover:text-foreground";
const itemActive = "border-primary bg-primary font-medium text-on-primary";
const itemDisabled =
  "cursor-not-allowed border-border bg-surface text-subtle-foreground opacity-60";

export default function Pagination({
  page,
  pageCount,
  getHref,
  total,
  pageSize,
  itemLabel,
  label = "صفحه‌بندی",
  className,
}: PaginationProps) {
  const items = buildPageItems(page, pageCount);
  const hasPrevious = page > 1;
  const hasNext = page < pageCount;
  const range =
    total !== undefined && pageSize !== undefined && total > 0
      ? buildRangeText(page, total, pageSize, itemLabel)
      : null;

  return (
    <nav
      aria-label={label}
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-center",
        range === null ? "justify-center" : "justify-between",
        className,
      )}
    >
      {range !== null ? (
        <p className="text-label-md text-subtle-foreground tabular-nums">
          {range}
        </p>
      ) : null}

      <ul className="flex flex-wrap items-center justify-center gap-1.5">
        <li>
          {hasPrevious ? (
            <Link
              href={getHref(page - 1)}
              className={cn(itemBase, itemIdle)}
            >
              <ChevronIcon direction="start" className="size-4" />
              <span className="hidden sm:inline">قبلی</span>
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className={cn(itemBase, itemDisabled)}
            >
              <ChevronIcon direction="start" className="size-4" />
              <span className="hidden sm:inline">قبلی</span>
            </span>
          )}
        </li>

        {items.map((item, index) =>
          item === "ellipsis" ? (
            <li key={`ellipsis-${index}`} aria-hidden="true">
              <span className="inline-flex h-11 min-w-8 items-center justify-center text-label-md text-subtle-foreground sm:h-10">
                …
              </span>
            </li>
          ) : (
            <li key={item}>
              <Link
                href={getHref(item)}
                aria-current={item === page ? "page" : undefined}
                className={cn(
                  itemBase,
                  "px-3 tabular-nums",
                  item === page ? itemActive : itemIdle,
                )}
              >
                {toPersianDigits(String(item))}
              </Link>
            </li>
          ),
        )}

        <li>
          {hasNext ? (
            <Link href={getHref(page + 1)} className={cn(itemBase, itemIdle)}>
              <span className="hidden sm:inline">بعدی</span>
              <ChevronIcon direction="end" className="size-4" />
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className={cn(itemBase, itemDisabled)}
            >
              <span className="hidden sm:inline">بعدی</span>
              <ChevronIcon direction="end" className="size-4" />
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
