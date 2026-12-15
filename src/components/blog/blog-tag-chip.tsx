import Link from "next/link";

import { getBlogTagPath } from "@/src/lib/constants/blog-routes.constants";

type BlogTagChipProps = {
  name: string;
  /** The current tag key of the filter. */
  slug: string;
};

/** One suggested tag: a chip that turns the list into that tag filter. */
export default function BlogTagChip({ name, slug }: BlogTagChipProps) {
  return (
    <Link
      href={getBlogTagPath(slug)}
      className="focus-ring motion-fast inline-flex h-8 items-center gap-1 rounded-chip bg-surface-muted px-3 text-body-sm text-muted-foreground hover:bg-primary-soft hover:text-primary-soft-foreground"
    >
      <span aria-hidden="true">#</span>
      <span>{name}</span>
    </Link>
  );
}
