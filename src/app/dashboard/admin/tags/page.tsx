import { Suspense } from "react";
import TagSuggestedFilter from "@/src/components/dashboard/taxonomy/tag-suggested-filter";
import CreateTaxonomyButton from "@/src/components/dashboard/taxonomy/create-taxonomy-button";
import TaxonomyContentSkeleton from "@/src/components/dashboard/taxonomy/taxonomy-content-skeleton";
import TaxonomyList from "@/src/components/dashboard/taxonomy/taxonomy-list";
import TaxonomyToolbar from "@/src/components/dashboard/taxonomy/taxonomy-toolbar";
import PageHeader from "@/src/components/ui/page-header";
import Pagination from "@/src/components/ui/pagination";
import { TAXONOMY_PAGE_SIZE } from "@/src/lib/constants/taxonomy.constants";
import { requirePermission } from "@/src/lib/dal";
import { listTagMergeOptions, listTags } from "@/src/lib/db/taxonomy";
import {
  taxonomyListParamsSchema,
  type TaxonomyListParams,
} from "@/src/lib/validations/taxonomy.schema";
import {
  createTagAction,
  deleteTagAction,
  mergeTagsAction,
  setTagSuggestedAction,
  updateTagAction,
} from "./actions";

type TagsPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

// Pagination must carry the search term and the suggested filter; `page` only
// appears when it matters.
function buildHref(params: TaxonomyListParams) {
  return (page: number) => {
    const search = new URLSearchParams();

    if (params.q) search.set("q", params.q);
    if (params.suggested !== "all") search.set("suggested", params.suggested);
    if (page > 1) search.set("page", String(page));

    const query = search.toString();
    return query ? `?${query}` : "?";
  };
}

const TagsPage = ({ searchParams }: TagsPageProps) => {
  return (
    <div className="mx-auto flex w-full max-w-dashboard flex-col gap-section-dashboard px-gutter-dashboard py-6">
      <PageHeader
        title="برچسب‌ها"
        description="برچسب‌های مقاله‌ها را مدیریت کنید، پیشنهادها را تعیین کنید و برچسب‌های تکراری را ادغام کنید."
        actions={
          <CreateTaxonomyButton
            label="افزودن برچسب"
            dialogTitle="برچسب جدید"
            action={createTagAction}
            kind="tag"
            className="w-full md:w-auto"
          />
        }
      />
      <Suspense fallback={<TaxonomyContentSkeleton kind="tag" />}>
        <TagsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
};

async function TagsContent({ searchParams }: TagsPageProps) {
  // Layouts are not re-run on client navigation, so the page checks its own
  // permission as well.
  await requirePermission({ tag: ["manage"] });

  // Every field falls back to a safe default, so this cannot throw on a
  // hand-written URL.
  const params = taxonomyListParamsSchema.parse(await searchParams);

  const [result, mergeOptions] = await Promise.all([
    listTags({
      q: params.q,
      page: params.page,
      suggested: params.suggested,
    }),
    listTagMergeOptions(),
  ]);

  return (
    <section
      aria-label="فهرست برچسب‌ها"
      className="overflow-hidden rounded-card border border-border bg-surface shadow-card"
    >
      <div className="border-b border-border px-card">
        <TagSuggestedFilter current={params.suggested} query={params.q} />
      </div>

      <TaxonomyToolbar
        action="/dashboard/admin/tags"
        searchLabel="جستجوی برچسب"
        defaultQuery={params.q}
        preservedParams={{
          suggested: params.suggested === "all" ? undefined : params.suggested,
        }}
      />
      <TaxonomyList
        kind="tag"
        items={result.items}
        query={params.q}
        updateAction={updateTagAction}
        deleteAction={deleteTagAction}
        mergeAction={mergeTagsAction}
        mergeOptions={mergeOptions}
        suggestedAction={setTagSuggestedAction}
      />
      {result.total > 0 ? (
        <Pagination
          page={result.page}
          pageCount={result.pageCount}
          total={result.total}
          pageSize={TAXONOMY_PAGE_SIZE}
          itemLabel="برچسب"
          label="صفحه‌بندی برچسب‌ها"
          getHref={buildHref(params)}
          className="border-t border-border px-card py-4"
        />
      ) : null}
    </section>
  );
}

export default TagsPage;
