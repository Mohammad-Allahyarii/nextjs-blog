import { ButtonLink } from "@/src/components/common/Button";
import BlogTagChip from "@/src/components/blog/blog-tag-chip";
import NotebookIllustration from "@/src/components/ui/notebook-illustration";
import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";
import type { SearchTagSuggestion } from "@/src/lib/types/search.types";

type SearchEmptyStateProps = {
  query: string;
  suggestedTags: readonly SearchTagSuggestion[];
};

/** Shown when a real search finds no post: suggestion chips and the archive link. */
export default function SearchEmptyState({
  query,
  suggestedTags,
}: SearchEmptyStateProps) {
  return (
    <section aria-label="نتیجه‌ای یافت نشد" className="mx-auto w-full max-w-4xl">
      <div className="flex flex-col items-center gap-6 rounded-card border border-border bg-surface p-6 text-center shadow-card md:p-12">
        <NotebookIllustration />

        <div className="flex max-w-md flex-col gap-2">
          <h2 className="text-title-lg text-foreground md:text-headline-md">
            هیچ نوشته‌ای با عبارت «{query}» پیدا نشد
          </h2>
          <p className="text-body-md text-muted-foreground text-pretty">
            املای کلمات را بررسی کنید، عبارت کوتاه‌تری بنویسید یا یکی از
            موضوعات پیشنهادی زیر را امتحان کنید.
          </p>
        </div>

        {suggestedTags.length > 0 ? (
          <div className="flex flex-col items-center gap-3">
            <p className="text-label-sm text-subtle-foreground">
              برچسب‌های پیشنهادی
            </p>
            <ul
              aria-label="برچسب‌های پیشنهادی"
              className="flex flex-wrap justify-center gap-2"
            >
              {suggestedTags.map((tag) => (
                <li key={tag.slug}>
                  <BlogTagChip
                    name={tag.name}
                    slug={tag.slug}
                    className="min-h-11 md:min-h-9"
                  />
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <ButtonLink
          href={BLOG_PATH}
          variant="primary"
          size="md"
          className="w-full sm:w-auto"
        >
          مرور همه نوشته‌ها
        </ButtonLink>
      </div>
    </section>
  );
}
