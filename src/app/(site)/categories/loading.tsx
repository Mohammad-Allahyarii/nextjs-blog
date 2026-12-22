import { CategoriesPageSkeleton } from "@/src/components/blog/blog-skeletons";

export default function CategoriesLoading() {
  return (
    <div className="mx-auto w-full max-w-canvas px-gutter py-section">
      <CategoriesPageSkeleton />
    </div>
  );
}
