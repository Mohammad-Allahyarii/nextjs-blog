import { Suspense } from "react";
import CreateTaxonomyButton from "@/src/components/dashboard/taxonomy/create-taxonomy-button";
import TaxonomyContentSkeleton from "@/src/components/dashboard/taxonomy/taxonomy-content-skeleton";
import TaxonomyList from "@/src/components/dashboard/taxonomy/taxonomy-list";
import TaxonomyToolbar from "@/src/components/dashboard/taxonomy/taxonomy-toolbar";
import PageHeader from "@/src/components/ui/page-header";
import Pagination from "@/src/components/ui/pagination";
import { TAXONOMY_PAGE_SIZE } from "@/src/lib/constants/taxonomy.constants";
import { requirePermission } from "@/src/lib/dal";
import { listCategories } from "@/src/lib/db/taxonomy";
import { getCloudinaryCloudName } from "@/src/lib/utils/cloudinary.utils";
import {
  taxonomyListParamsSchema,
  type TaxonomyListParams,
} from "@/src/lib/validations/taxonomy.schema";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "./actions";

type CategoriesPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

// Pagination must carry the search term; `page` only appears when it matters.
function buildHref(params: TaxonomyListParams) {
  return (page: number) => {
    const search = new URLSearchParams();

    if (params.q) search.set("q", params.q);
    if (page > 1) search.set("page", String(page));

    const query = search.toString();
    return query ? `?${query}` : "?";
  };
}

const CategoriesPage = ({ searchParams }: CategoriesPageProps) => {
  // Read on the server: the browser has no cloud name to render a preview with.
  const cloudName = getCloudinaryCloudName();

  return (
    <div className="mx-auto flex w-full max-w-dashboard flex-col gap-section-dashboard px-gutter-dashboard py-6">
      <PageHeader
        title="دسته‌بندی‌ها"
        description="دسته‌بندی‌های مقاله‌ها را مدیریت کنید."
        actions={
          <CreateTaxonomyButton
            label="افزودن دسته‌بندی"
            dialogTitle="دسته‌بندی جدید"
            action={createCategoryAction}
            kind="category"
            cloudName={cloudName}
            className="w-full md:w-auto"
          />
        }
      />
      <Suspense fallback={<TaxonomyContentSkeleton kind="category" />}>
        <CategoriesContent searchParams={searchParams} cloudName={cloudName} />
      </Suspense>
    </div>
  );
};

async function CategoriesContent({
  searchParams,
  cloudName,
}: CategoriesPageProps & { cloudName: string | undefined }) {
  // Layouts are not re-run on client navigation, so the page checks its own
  // permission as well.
  await requirePermission({ category: ["manage"] });

  // Every field falls back to a safe default, so this cannot throw on a
  // hand-written URL.
  const params = taxonomyListParamsSchema.parse(await searchParams);

  const result = await listCategories(params);

  return (
    <section
      aria-label="فهرست دسته‌بندی‌ها"
      className="overflow-hidden rounded-card border border-border bg-surface shadow-card"
    >
      <TaxonomyToolbar
        action="/dashboard/admin/categories"
        searchLabel="جستجوی دسته‌بندی"
        defaultQuery={params.q}
      />
      <TaxonomyList
        kind="category"
        items={result.items}
        query={params.q}
        updateAction={updateCategoryAction}
        deleteAction={deleteCategoryAction}
        cloudName={cloudName}
      />
      {result.total > 0 ? (
        <Pagination
          page={result.page}
          pageCount={result.pageCount}
          total={result.total}
          pageSize={TAXONOMY_PAGE_SIZE}
          itemLabel="دسته‌بندی"
          label="صفحه‌بندی دسته‌بندی‌ها"
          getHref={buildHref(params)}
          className="border-t border-border px-card py-4"
        />
      ) : null}
    </section>
  );
}

export default CategoriesPage;
