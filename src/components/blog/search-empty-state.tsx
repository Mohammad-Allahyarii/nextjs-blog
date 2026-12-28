import { ButtonLink } from "@/src/components/common/Button";
import BlogTagChip from "@/src/components/blog/blog-tag-chip";
import EmptyState from "@/src/components/ui/empty-state";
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
      <EmptyState
        className="gap-6 p-6 md:p-12"
        titleAs="h2"
        title={`هیچ نوشته‌ای با عبارت «${query}» پیدا نشد`}
        description="املای کلمات را بررسی کنید، عبارت کوتاه‌تری بنویسید یا یکی از موضوعات پیشنهادی زیر را امتحان کنید."
        action={
          <ButtonLink
            href={BLOG_PATH}
            variant="primary"
            size="md"
            className="w-full sm:w-auto"
          >
            مرور همه نوشته‌ها
          </ButtonLink>
        }
      >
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
                  <BlogTagChip name={tag.name} slug={tag.slug} />
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </EmptyState>
    </section>
  );
}
