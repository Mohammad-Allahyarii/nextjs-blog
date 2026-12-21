import BlogTagChip from "@/src/components/blog/blog-tag-chip";

type CategoryTagsProps = {
  tags: readonly { name: string; slug: string }[];
};

/**
 * Suggested tags row under the category header. The tags are the general
 * suggested tags of the site, not tied to the category.
 */
export default function CategoryTags({ tags }: CategoryTagsProps) {
  if (tags.length === 0) return null;

  return (
    <section
      aria-label="برچسب‌های پرطرفدار"
      className="flex flex-col gap-2 border-b border-border pb-4 md:flex-row md:flex-wrap md:items-center"
    >
      <span className="text-label-md text-subtle-foreground md:me-1">
        برچسب‌های پرطرفدار:
      </span>

      <ul className="flex flex-wrap items-center gap-2">
        {tags.map((tag) => (
          <li key={tag.slug}>
            <BlogTagChip
              name={tag.name}
              slug={tag.slug}
              className="min-h-11 md:min-h-9"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
