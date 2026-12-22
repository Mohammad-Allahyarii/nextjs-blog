import type { ReactNode } from "react";

import { ButtonLink } from "@/src/components/common/Button";
import FilterOffIcon from "@/src/components/icons/filter-off-icon";
import NotebookIllustration from "@/src/components/ui/notebook-illustration";

type BlogEmptyStateProps = {
  title: string;
  description: string;
  /** Accessible name of the section; the no-result label by default. */
  label?: string;
  /** When given, shows the primary "clear filters" button to this address. */
  clearFiltersHref?: string;
  /** Extra content under the button, for example suggested tags. */
  children?: ReactNode;
};

/** Card shown when a blog list, filter or search has no posts. */
export default function BlogEmptyState({
  title,
  description,
  label = "نتیجه‌ای یافت نشد",
  clearFiltersHref,
  children,
}: BlogEmptyStateProps) {
  return (
    <section aria-label={label} className="py-2 md:py-8">
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-6 rounded-card border border-border bg-surface p-8 text-center shadow-card md:p-12">
        <NotebookIllustration />
        <div className="flex max-w-md flex-col gap-2">
          <h2 className="text-title-lg text-foreground md:text-headline-md">
            {title}
          </h2>
          <p className="text-body-md text-muted-foreground text-pretty">
            {description}
          </p>
        </div>
        {clearFiltersHref !== undefined ? (
          <ButtonLink
            href={clearFiltersHref}
            variant="primary"
            size="md"
            className="w-full md:w-auto"
          >
            <FilterOffIcon />
            پاک کردن فیلترها
          </ButtonLink>
        ) : null}
        {children}
      </div>
    </section>
  );
}
