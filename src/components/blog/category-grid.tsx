import CategoryCard from "@/src/components/blog/category-card";
import type { PublicCategory } from "@/src/lib/types/public-category.types";

type CategoryGridProps = {
  categories: PublicCategory[];
  cloudName: string;
};

export default function CategoryGrid({ categories, cloudName }: CategoryGridProps) {
  return (
    <ul className="grid gap-grid sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => (
        <li key={category.id}>
          {/* The page h1 sits above, so the cards are h2 here. */}
          <CategoryCard category={category} cloudName={cloudName} />
        </li>
      ))}
    </ul>
  );
}
