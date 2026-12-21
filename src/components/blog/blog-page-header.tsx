import type { ReactNode } from "react";

import { toPersianDigits } from "@/src/lib/utils/digits.utils";

const TITLE = "مقاله‌ها";
const DESCRIPTION =
  "کاوشی در هندسه کلمات، هنر تامل و بازخوانی شیوه‌های ماندگار نوشتن";

type BlogPageHeaderProps = {
  /** Real number of posts in the current view. Omitted while loading. */
  total?: number;
  /** True for a category, tag or search view. */
  filtered?: boolean;
  /** The ruled search field under the description. */
  search?: ReactNode;
};

export default function BlogPageHeader({
  total,
  filtered = false,
  search,
}: BlogPageHeaderProps) {
  return (
    <section className="flex flex-col gap-4 border-b border-border pb-6 md:gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-headline-lg text-foreground md:text-display-lg">
            {TITLE}
          </h1>
          {total !== undefined ? (
            <span className="text-label-md text-subtle-foreground tabular-nums">
              {toPersianDigits(String(total))}{" "}
              {filtered ? "نوشته یافت شد" : "نوشته منتشرشده"}
            </span>
          ) : null}
        </div>
        <p className="max-w-prose text-body-md text-muted-foreground text-pretty md:text-body-lg">
          {DESCRIPTION}
        </p>
      </div>
      {search}
    </section>
  );
}
