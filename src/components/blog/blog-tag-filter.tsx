import Link from "next/link";

import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";

type BlogTagFilterProps = {
  /** Display name of the tag that filters the list. */
  name: string;
};

/** The title of a tag-filtered list, with a link back to the whole list. */
export default function BlogTagFilter({ name }: BlogTagFilterProps) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface p-card shadow-card">
      <h2 className="text-body-lg font-medium text-foreground">
        {`مقاله‌های برچسب «${name}»`}
      </h2>
      <Link
        href={BLOG_PATH}
        className="rounded-chip text-body-sm text-primary motion-fast focus-ring hover:text-primary-hover"
      >
        حذف فیلتر
      </Link>
    </section>
  );
}
