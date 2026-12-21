import Chip from "@/src/components/ui/chip";
import {
  BLOG_PATH,
  getBlogCategoryPath,
} from "@/src/lib/constants/blog-routes.constants";
import type { PublicCategory } from "@/src/lib/types/public-category.types";
import { cn } from "@/src/lib/utils/ui.utils";

/** All chip plus the nine category chips the home design shows at most. */
export const HOME_CATEGORY_CHIP_LIMIT = 9;

// 44px touch targets on mobile, compact chips from md up.
const CHIP_CLASS = "min-h-11 shrink-0 md:min-h-9";

type HomeCategoryChipsProps = {
  categories: PublicCategory[];
};

/**
 * Category chip row under the hero. The first chip links to the whole archive
 * and looks selected, but it does not mark the current page.
 */
export default function HomeCategoryChips({
  categories,
}: HomeCategoryChipsProps) {
  if (categories.length === 0) return null;

  const shown = categories.slice(0, HOME_CATEGORY_CHIP_LIMIT);

  return (
    <section aria-label="دسته‌بندی موضوعات" className="-mt-4 md:-mt-6">
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto py-1">
        <Chip
          variant="action"
          href={BLOG_PATH}
          className={cn(
            CHIP_CLASS,
            "bg-primary text-on-primary hover:bg-primary-hover",
          )}
        >
          همه نوشته‌ها
        </Chip>

        {shown.map((category) => (
          <Chip
            key={category.id}
            variant="action"
            href={getBlogCategoryPath(category.slug)}
            className={CHIP_CLASS}
          >
            {category.name}
          </Chip>
        ))}
      </div>
    </section>
  );
}
