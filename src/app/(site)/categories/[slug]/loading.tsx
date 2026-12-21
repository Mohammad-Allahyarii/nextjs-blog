import { CategoryPageSkeleton } from "@/src/components/blog/blog-skeletons";

export default function CategoryLoading() {
  return (
    <div className="mx-auto w-full max-w-canvas px-gutter py-section">
      <CategoryPageSkeleton />
    </div>
  );
}
