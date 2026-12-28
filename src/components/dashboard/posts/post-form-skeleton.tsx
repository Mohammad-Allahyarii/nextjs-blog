import Skeleton from "@/src/components/ui/skeleton";

const ACTION_BUTTONS = [0, 1];
const PUBLICATION_FIELDS = [0, 1, 2];
const SIDE_CARD_CLASSES =
  "flex min-w-0 flex-col gap-3 rounded-card border border-border bg-surface p-4";

/**
 * Mirrors PostForm: the action bar card, the writing card with its title
 * header, sticky toolbar and canvas, and the three sidebar cards.
 */
export default function PostFormSkeleton() {
  return (
    <div aria-busy="true" className="flex w-full min-w-0 flex-col gap-grid">
      <div className="flex min-h-topbar flex-wrap items-center justify-between gap-2 rounded-card border border-border bg-surface-notebook px-4 py-2 md:px-card">
        <Skeleton className="h-6 w-40 max-w-full" />
        <div className="ms-auto flex min-w-0 flex-wrap items-center justify-end gap-2">
          {ACTION_BUTTONS.map((key) => (
            <Skeleton
              key={key}
              className="h-control-md w-28 max-lg:h-control-touch"
            />
          ))}
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-grid lg:grid-cols-12 lg:items-start">
        <div className="flex min-w-0 flex-col rounded-card border border-border bg-surface lg:col-span-8">
          <div className="rounded-t-card border-b border-rule-line bg-surface-notebook px-4 pb-4 pt-4 md:px-featured">
            <Skeleton className="h-10 w-2/3 max-w-full" />
          </div>

          <div className="no-scrollbar editor-toolbar-sticky sticky z-10 flex items-center gap-2 overflow-x-auto border-b border-border bg-surface px-3 py-2 md:px-card">
            {Array.from({ length: 7 }, (_, index) => (
              <Skeleton
                key={index}
                className="size-control-xs shrink-0 max-lg:size-control-touch"
              />
            ))}
          </div>

          <div className="p-4 md:p-featured">
            <Skeleton className="min-h-96 w-full rounded-card md:min-h-120" />
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-grid lg:col-span-4">
          <div className={SIDE_CARD_CLASSES}>
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-5 w-16 rounded-chip" />
            </div>
            <Skeleton className="aspect-video w-full rounded-control" />
            <Skeleton className="h-5 w-2/3 max-w-full" />
          </div>

          <div className={SIDE_CARD_CLASSES}>
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-control-touch w-full" />
            </div>
            {PUBLICATION_FIELDS.map((key) => (
              <div key={key} className="flex flex-col gap-1.5 border-t border-rule-line pt-3">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-control-md w-full max-lg:h-control-touch" />
              </div>
            ))}
          </div>

          <div className={SIDE_CARD_CLASSES}>
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-control-md w-full max-lg:h-control-touch" />
              <Skeleton className="h-5 w-2/3 max-w-full" />
            </div>
            <div className="flex flex-col gap-1.5 border-t border-rule-line pt-3">
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-5 w-16" />
              </div>
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
