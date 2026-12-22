import HomeCategoryTile from "@/src/components/home/home-category-tile";
import type { PublicCategory } from "@/src/lib/types/public-category.types";

type CategoryGridProps = {
  categories: PublicCategory[];
  /** Needed to build the cover URLs; an empty value falls back to the letter. */
  cloudName: string;
};

/** The responsive grid of every listed category, built on the home tile. */
export default function CategoryGrid({ categories, cloudName }: CategoryGridProps) {
  return (
    <ul aria-label="فهرست دسته‌بندی‌ها" className="grid gap-grid sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => (
        <li key={category.id} className="min-w-0">
          {/* The page h1 sits above, so the tile titles are h2 here. */}
          <HomeCategoryTile
            category={category}
            variant="index"
            headingLevel="h2"
            cloudName={cloudName}
          />
        </li>
      ))}
    </ul>
  );
}
