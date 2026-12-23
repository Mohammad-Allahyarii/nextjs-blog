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

const EMPTY_CARD_CLASS = "rounded-none border-0 shadow-none";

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
        className={cn(EMPTY_CARD_CLASS, className)}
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
    <div className={cn("flex flex-col", className)}>
      <div className="hidden md:block">
        <Table
          caption={labels.caption}
          className={cn(
            "table-fixed",
            showsSuggested ? "min-w-4xl" : "min-w-3xl",
          )}
        >
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>نام</TableHead>
              {showsSuggested ? (
                <TableHead className="w-36 whitespace-nowrap">پیشنهاد</TableHead>
              ) : null}
              <TableHead className="w-44 whitespace-nowrap">
                نشانه‌ی آدرس
              </TableHead>
              <TableHead className="w-28 whitespace-nowrap">
                تعداد مقاله
              </TableHead>
              <TableHead className="w-20 whitespace-nowrap text-end">
                عملیات
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="break-words text-label-md text-foreground">
                      {item.name}
                    </span>
                    {item.description ? (
                      <span className="line-clamp-2 break-words text-body-sm text-muted-foreground">
                        {item.description}
                      </span>
                    ) : null}
                    {item.showInFilter ? (
                      <Badge className="w-fit">در فیلتر</Badge>
                    ) : null}
                  </div>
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
                    title={item.slug}
                    className="block truncate text-start text-label-sm text-subtle-foreground"
                  >
                    {item.slug}
                  </span>
                </TableCell>
                <TableCell>
                  <span className="whitespace-nowrap text-body-sm text-muted-foreground tabular-nums">
                    {item.postCount.toLocaleString("fa-IR")}
                  </span>
                </TableCell>
                <TableCell className="text-end">
                  <div className="flex justify-end">{renderActions(item)}</div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col divide-y divide-rule-line md:hidden">
        {items.map((item) => (
          <li key={item.id}>
            <article className="flex flex-col gap-3 p-4">
              <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p className="break-words text-label-md text-foreground">
                    {item.name}
                  </p>
                  {item.description ? (
                    <p className="line-clamp-2 break-words text-body-sm text-muted-foreground">
                      {item.description}
                    </p>
                  ) : null}
                  {item.showInFilter ? (
                    <Badge className="w-fit">در فیلتر</Badge>
                  ) : null}
                </div>
                <div className="shrink-0">{renderActions(item)}</div>
              </div>

              <div className="flex min-w-0 items-center justify-between gap-2 rounded-control border border-rule-line bg-surface-notebook px-3 py-2">
                <span className="shrink-0 text-label-sm text-subtle-foreground">
                  نشانی:
                </span>
                <span
                  dir="ltr"
                  title={item.slug}
                  className="min-w-0 truncate text-label-sm text-muted-foreground"
                >
                  {item.slug}
                </span>
              </div>

              {showsSuggested ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-label-sm text-muted-foreground">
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

              <div className="flex items-center justify-between gap-2">
                <span className="text-label-sm text-muted-foreground">
                  تعداد مقاله
                </span>
                <span className="text-body-sm text-foreground tabular-nums">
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
