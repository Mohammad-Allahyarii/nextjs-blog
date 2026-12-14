import Link from "next/link";

import { getBlogTagPath } from "@/src/lib/constants/blog-routes.constants";

type ArticleTagsProps = {
  /** The tags of the post; each link opens the filtered blog list. */
  tags: readonly { name: string; slug: string }[];
};

// No tag means no block: the article keeps its layout without an empty heading.
export default function ArticleTags({ tags }: ArticleTagsProps) {
  if (tags.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="article-tags-heading"
      className="flex flex-col gap-3 max-w-reading mx-auto w-full"
    >
      <h2
        id="article-tags-heading"
        className="text-body-sm font-medium text-foreground"
      >
        برچسب‌ها
      </h2>

      <ul className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <li key={tag.slug}>
            <Link
              href={getBlogTagPath(tag.slug)}
              className="inline-flex h-9 items-center rounded-chip bg-surface px-4 text-body-sm text-muted-foreground shadow-card motion-fast focus-ring hover:bg-surface-muted"
            >
              {tag.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
