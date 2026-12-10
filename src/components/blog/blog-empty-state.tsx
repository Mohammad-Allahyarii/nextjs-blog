import EmptyState from "@/src/components/ui/empty-state";

// The design has no empty state, so the copy of the previous page is kept.
export default function BlogEmptyState() {
  return (
    <EmptyState
      title="هنوز مقاله‌ای منتشر نشده است."
      description="به‌زودی نوشته‌های جدید اینجا قرار می‌گیرند."
    />
  );
}
