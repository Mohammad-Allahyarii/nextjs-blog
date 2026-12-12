import type { Metadata } from "next";

import CategoryGrid from "@/src/components/blog/category-grid";
import EmptyState from "@/src/components/ui/empty-state";
import PageHeader from "@/src/components/ui/page-header";
import { getCachedPublicCategories } from "@/src/lib/cache/public-posts.cache";
import { getCloudinaryCloudName } from "@/src/lib/utils/cloudinary.utils";
import { selectCategoryGridItems } from "@/src/lib/utils/public-categories.utils";

export const metadata: Metadata = {
  title: "همه‌ی دسته‌ها",
  description: "مقاله‌ها را بر اساس موضوع پیدا کنید.",
  alternates: { canonical: "/categories" },
};

export default async function CategoriesPage() {
  // Only the cached list is read here, so the page stays static for everyone.
  const categories = selectCategoryGridItems(await getCachedPublicCategories());

  return (
    <div className="mx-auto flex w-full max-w-canvas flex-col gap-section px-gutter py-section">
      <PageHeader
        title="همه‌ی دسته‌ها"
        description="مقاله‌ها را بر اساس موضوع پیدا کنید."
      />
      {categories.length === 0 ? (
        <EmptyState title="هنوز دسته‌بندی‌ای وجود ندارد" />
      ) : (
        <CategoryGrid
          categories={categories}
          cloudName={getCloudinaryCloudName() ?? ""}
        />
      )}
    </div>
  );
}
