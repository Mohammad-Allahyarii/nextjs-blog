import Link from "next/link";

import ChevronIcon from "@/src/components/icons/chevron-icon";
import { cn } from "@/src/lib/utils/ui.utils";

type SectionTitleProps = {
  title: string;
  /** Optional id for the heading, so a section can reference it. */
  id?: string;
  /** Shows a "view all" link only when a real route is passed. */
  viewAllHref?: string;
  viewAllLabel?: string;
  className?: string;
};

export default function SectionTitle({
  title,
  id,
  viewAllHref,
  viewAllLabel = "مشاهده همه",
  className,
}: SectionTitleProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4",
        className,
      )}
    >
      <h2
        id={id}
        className="text-headline-md text-foreground md:text-headline-lg"
      >
        {title}
      </h2>
      {viewAllHref !== undefined ? (
        <Link
          href={viewAllHref}
          className="focus-ring motion-fast inline-flex min-h-11 shrink-0 items-center gap-1 rounded-control text-label-lg text-primary hover:text-primary-hover md:min-h-0"
        >
          <span>{viewAllLabel}</span>
          <ChevronIcon direction="end" className="size-4 shrink-0" />
        </Link>
      ) : null}
    </div>
  );
}
