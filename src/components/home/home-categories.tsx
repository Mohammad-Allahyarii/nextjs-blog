import SectionTitle from "@/src/components/ui/section-title";
import type { PublicCategory } from "@/src/lib/types/public-category.types";
import HomeCategoryTile from "./home-category-tile";
import {
  HOME_CATEGORY_LIMIT,
  getHomeCategoryLayout,
} from "./home-category-layout";
import { cn } from "@/src/lib/utils/ui.utils";

export { HOME_CATEGORY_LIMIT } from "./home-category-layout";

export const HOME_CATEGORIES_HEADING_ID = "home-categories-heading";

const CATEGORIES_PATH = "/categories";

type HomeCategoriesProps = {
  categories: PublicCategory[];
};

export default function HomeCategories({ categories }: HomeCategoriesProps) {
  // Without real categories the section stays out of the page.
  if (categories.length === 0) return null;

  const shown = categories.slice(0, HOME_CATEGORY_LIMIT);
  const layout = getHomeCategoryLayout(shown.length);

  return (
    <section
      aria-labelledby={HOME_CATEGORIES_HEADING_ID}
      className="flex flex-col gap-grid"
    >
      <SectionTitle
        title="دسته‌بندی‌ها"
        id={HOME_CATEGORIES_HEADING_ID}
        viewAllHref={CATEGORIES_PATH}
      />

      <ul className={layout.gridClass}>
        {shown.map((category, index) => (
          <li key={category.id} className={ cn( index === 0 ? "md:col-span-2" : "", index === shown.length - 1 ? "md:col-span-2" : "" ) }>
            <HomeCategoryTile
              category={category}
              layout={layout.tiles[index] ?? { spanClass: "", tone: "surface", large: false }}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
