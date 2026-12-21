import Chip from "@/src/components/ui/chip";
import { getBlogTagPath } from "@/src/lib/constants/blog-routes.constants";

type ArticleTagsProps = {
  /** The tags of the post; each link opens the filtered blog list. */
  tags: readonly { name: string; slug: string }[];
};

// No tag means no block: the article keeps its layout without an empty row.
export default function ArticleTags({ tags }: ArticleTagsProps) {
  if (tags.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="برچسب‌ها"
      className="mx-auto flex w-full max-w-reading flex-wrap items-center gap-2 border-t border-border pt-6"
    >
      <span className="me-1 text-label-md text-subtle-foreground">
        برچسب‌ها:
      </span>

      <ul className="flex flex-wrap items-center gap-2">
        {tags.map((tag) => (
          <li key={tag.slug}>
            <Chip
              href={getBlogTagPath(tag.slug)}
              className="min-h-11 md:min-h-9"
            >
              {tag.name}
            </Chip>
          </li>
        ))}
      </ul>
    </section>
  );
}
