import type { ReactNode } from "react";

import { ButtonLink } from "@/src/components/common/Button";
import FilterOffIcon from "@/src/components/icons/filter-off-icon";
import EmptyState from "@/src/components/ui/empty-state";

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
      <EmptyState
        className="mx-auto w-full max-w-2xl gap-6 p-8 md:p-12"
        titleAs="h2"
        title={title}
        description={description}
        action={
          clearFiltersHref !== undefined ? (
            <ButtonLink
              href={clearFiltersHref}
              variant="primary"
              size="md"
              className="w-full md:w-auto"
            >
              <FilterOffIcon />
              پاک کردن فیلترها
            </ButtonLink>
          ) : undefined
        }
      >
        {children}
      </EmptyState>
    </section>
  );
}
