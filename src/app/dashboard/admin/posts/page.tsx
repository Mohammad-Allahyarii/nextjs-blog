import { Suspense } from "react";

import StaffPostsList from "@/src/components/dashboard/posts/review/staff-posts-list";
import StaffPostsSkeleton from "@/src/components/dashboard/posts/review/staff-posts-skeleton";
import StaffPostsToolbar from "@/src/components/dashboard/posts/review/staff-posts-toolbar";
import EmptyState from "@/src/components/ui/empty-state";
import PageHeader from "@/src/components/ui/page-header";
import Pagination from "@/src/components/ui/pagination";
import { POSTS_PAGE_SIZE } from "@/src/lib/constants/post.constants";
import { hasPermission, requirePermission } from "@/src/lib/dal";
import { getSiteSettings } from "@/src/lib/db/settings";
import { listStaffPosts } from "@/src/lib/db/staff-posts";
import {
  postListParamsSchema,
  type PostListParams,
} from "@/src/lib/validations/post.schema";

type StaffPostsPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

// Pagination must carry the filters; `page` only appears when it matters.
function buildHref(params: PostListParams) {
  return (page: number) => {
    const search = new URLSearchParams();

    if (params.q) search.set("q", params.q);
    if (params.status) search.set("status", params.status);
    if (page > 1) search.set("page", String(page));

    const query = search.toString();
    return query ? `?${query}` : "?";
  };
}

const StaffPostsPage = ({ searchParams }: StaffPostsPageProps) => {
  return (
    <div className="mx-auto flex w-full max-w-dashboard flex-col gap-section-dashboard px-gutter-dashboard py-6">
      <PageHeader
        title="همه‌ی مقاله‌ها"
        description="مقاله‌های همه‌ی نویسنده‌ها را بررسی و مدیریت کنید."
      />
      <Suspense fallback={<StaffPostsSkeleton />}>
        <StaffPostsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
};

async function StaffPostsContent({ searchParams }: StaffPostsPageProps) {
  // Layouts are not re-run on client navigation, so the page checks its own
  // permission before reading anything from the browser.
  await requirePermission({ post: ["review"] });

  // Every field falls back to a safe default, so this cannot throw on a
  // hand-written URL.
  const params = postListParamsSchema.parse(await searchParams);

  const [result, canManageFeatured, settings] = await Promise.all([
    listStaffPosts({
      q: params.q,
      status: params.status,
      page: params.page,
    }),
    hasPermission({ settings: ["manage"] }),
    getSiteSettings(),
  ]);

  const hasFilter = params.q !== undefined || params.status !== undefined;
  const showToolbar = hasFilter || result.total > 0;

  if (!showToolbar) {
    return (
      <EmptyState
        title="هنوز مقاله‌ای ثبت نشده است"
        description="وقتی نویسنده‌ها مقاله بنویسند اینجا نمایش داده می‌شود."
      />
    );
  }

  return (
    <section
      aria-label="فهرست مقاله‌ها"
      className="overflow-hidden rounded-card border border-border bg-surface shadow-card"
    >
      <StaffPostsToolbar
        defaultQuery={params.q}
        defaultStatus={params.status}
      />

      {result.total === 0 ? (
        <EmptyState
          title="مقاله‌ای پیدا نشد"
          description="فیلترها را تغییر دهید یا عبارت جستجو را ساده‌تر کنید."
          className="rounded-none border-0 shadow-none"
        />
      ) : (
        <StaffPostsList
          items={result.items}
          canManageFeatured={canManageFeatured}
          featuredPostId={settings.featuredPostId}
        />
      )}

      {result.total > 0 ? (
        <Pagination
          page={result.page}
          pageCount={result.pageCount}
          total={result.total}
          pageSize={POSTS_PAGE_SIZE}
          itemLabel="مقاله"
          getHref={buildHref(params)}
          className="border-t border-border px-card py-4"
        />
      ) : null}
    </section>
  );
}

export default StaffPostsPage;
