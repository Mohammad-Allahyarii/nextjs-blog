import Chip from "@/src/components/ui/chip";
import CloseIcon from "@/src/components/icons/close-icon";
import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";

type BlogTagFilterProps = {
  /** Display name of the tag that filters the list. */
  name: string;
};

/** The title of a tag-filtered list, with a link back to the whole list. */
export default function BlogTagFilter({ name }: BlogTagFilterProps) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface-notebook p-card shadow-card">
      <h2 className="text-title-md text-foreground">
        {`مقاله‌های برچسب «${name}»`}
      </h2>
      <Chip
        href={BLOG_PATH}
        variant="with-icon"
        icon={<CloseIcon className="size-4" />}
        className="min-h-11 md:min-h-9"
      >
        حذف فیلتر
      </Chip>
    </section>
  );
}
