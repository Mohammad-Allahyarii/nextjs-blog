import Chip from "@/src/components/ui/chip";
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
        className="text-label-md text-foreground"
      >
        برچسب‌ها
      </h2>

      <ul className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <li key={tag.slug}>
            <Chip href={getBlogTagPath(tag.slug)}>{tag.name}</Chip>
          </li>
        ))}
      </ul>
    </section>
  );
}
