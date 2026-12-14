import TagSuggestedToggle from "@/src/components/dashboard/taxonomy/tag-suggested-toggle";
import TaxonomyRowActions from "@/src/components/dashboard/taxonomy/taxonomy-row-actions";
import BookmarkIcon from "@/src/components/icons/bookmark-icon";
import EditNoteIcon from "@/src/components/icons/edit-note-icon";
import Badge from "@/src/components/ui/badge";
import EmptyState from "@/src/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import type {
  TaxonomyAction,
  TaxonomyItem,
  TaxonomyOption,
} from "@/src/lib/types/taxonomy.types";
import { cn } from "@/src/lib/utils/ui.utils";

type TaxonomyKind = "category" | "tag";

const kindLabels: Record<TaxonomyKind, { singular: string; caption: string }> = {
  category: { singular: "دسته‌بندی", caption: "فهرست دسته‌بندی‌ها" },
  tag: { singular: "برچسب", caption: "فهرست برچسب‌ها" },
};

const emptyStateTitle: Record<TaxonomyKind, string> = {
  category: "هنوز دسته‌بندی‌ای ساخته نشده است.",
  tag: "هنوز برچسبی ساخته نشده است.",
};

type TaxonomyListProps = {
  kind: TaxonomyKind;
  items: TaxonomyItem[];
  query?: string;
  updateAction: TaxonomyAction;
  deleteAction: TaxonomyAction;
  mergeAction?: TaxonomyAction;
  mergeOptions?: TaxonomyOption[];
  /** Tags only: the action that switches the suggestion flag of a row. */
  suggestedAction?: TaxonomyAction;
  cloudName?: string;
  className?: string;
};

export default function TaxonomyList({
  kind,
  items,
  query,
  updateAction,
  deleteAction,
  mergeAction,
  mergeOptions,
  suggestedAction,
  cloudName,
  className,
}: TaxonomyListProps) {
  const labels = kindLabels[kind];
  const showsSuggested = kind === "tag" && suggestedAction !== undefined;
  const emptyIcon =
    kind === "category" ? (
      <EditNoteIcon className="size-6" />
    ) : (
      <BookmarkIcon className="size-6" />
    );

  if (items.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={query ? "نتیجه‌ای پیدا نشد." : emptyStateTitle[kind]}
        className={className}
      />
    );
  }

  const renderActions = (item: TaxonomyItem) => (
    <TaxonomyRowActions
      kind={kind}
      item={item}
      updateAction={updateAction}
      deleteAction={deleteAction}
      mergeAction={mergeAction}
      mergeOptions={mergeOptions}
      cloudName={cloudName}
    />
  );

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="hidden overflow-hidden rounded-card border border-border bg-surface shadow-card md:block">
        <Table caption={labels.caption}>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[40%]">نام</TableHead>
              {showsSuggested ? <TableHead>پیشنهاد</TableHead> : null}
              <TableHead>نشانه‌ی آدرس</TableHead>
              <TableHead>تعداد مقاله</TableHead>
              <TableHead className="text-end">
                <span className="sr-only">عملیات</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <span className="block truncate text-body-sm font-medium text-foreground">
                    {item.name}
                  </span>
                  {item.showInFilter ? (
                    <Badge className="mt-1">در فیلتر</Badge>
                  ) : null}
                </TableCell>
                {showsSuggested ? (
                  <TableCell>
                    <TagSuggestedToggle
                      id={item.id}
                      name={item.name}
                      isSuggested={item.isSuggested}
                      action={suggestedAction}
                    />
                  </TableCell>
                ) : null}
                <TableCell>
                  <span
                    dir="ltr"
                    className="block truncate text-label text-muted-foreground"
                  >
                    {item.slug}
                  </span>
                </TableCell>
                <TableCell className="whitespace-nowrap text-body-sm text-muted-foreground">
                  {item.postCount.toLocaleString("fa-IR")}
                </TableCell>
                <TableCell className="text-end">
                  <div className="flex justify-end">{renderActions(item)}</div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col gap-3 md:hidden">
        {items.map((item) => (
          <li key={item.id}>
            <article className="rounded-card border border-border bg-surface p-card shadow-card">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-col">
                  <p className="truncate text-body-md font-medium text-foreground">
                    {item.name}
                  </p>
                  <p
                    dir="ltr"
                    className="truncate text-label text-muted-foreground"
                  >
                    {item.slug}
                  </p>
                  {item.showInFilter ? (
                    <Badge className="mt-1 w-fit">در فیلتر</Badge>
                  ) : null}
                </div>
                {renderActions(item)}
              </div>

              {showsSuggested ? (
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
                  <span className="text-label text-muted-foreground">
                    پیشنهاد در ویرایشگر
                  </span>
                  <TagSuggestedToggle
                    id={item.id}
                    name={item.name}
                    isSuggested={item.isSuggested}
                    action={suggestedAction}
                  />
                </div>
              ) : null}

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
                <span className="text-label text-muted-foreground">
                  تعداد مقاله
                </span>
                <span className="text-body-sm text-foreground">
                  {item.postCount.toLocaleString("fa-IR")}
                </span>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
