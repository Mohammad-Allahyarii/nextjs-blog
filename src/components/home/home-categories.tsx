import CategoryCard from "@/src/components/blog/category-card";
import SectionTitle from "@/src/components/ui/section-title";
import type { PublicCategory } from "@/src/lib/types/public-category.types";

/** Matches the six tiles of the home design; the index page shows all. */
export const HOME_CATEGORY_LIMIT = 6;

export const HOME_CATEGORIES_HEADING_ID = "home-categories-heading";

const CATEGORIES_PATH = "/categories";

type HomeCategoriesProps = {
  categories: PublicCategory[];
  cloudName: string;
};

export default function HomeCategories({
  categories,
  cloudName,
}: HomeCategoriesProps) {
  // Without real categories the section stays out of the page.
  if (categories.length === 0) return null;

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

      <ul className="grid gap-grid sm:grid-cols-2 lg:grid-cols-3">
        {categories.slice(0, HOME_CATEGORY_LIMIT).map((category) => (
          <li key={category.id}>
            {/* The section title is the h2, so every card title is an h3. */}
            <CategoryCard
              category={category}
              cloudName={cloudName}
              headingLevel="h3"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
