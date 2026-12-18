import type { ReactNode } from "react";

import { cn } from "@/src/lib/utils/ui.utils";

type FilterBarProps = {
  /** Search field. It takes the free space on wider screens. */
  search?: ReactNode;
  /** Selects and other filter fields. */
  fields?: ReactNode;
  /** Submit and reset buttons. */
  actions?: ReactNode;
  className?: string;
};

/**
 * Responsive layout for a filter form: one column on small screens and one
 * row from md. The search field fills the free space; fields and actions keep
 * their own width.
 */
export default function FilterBar({
  search,
  fields,
  actions,
  className,
}: FilterBarProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end",
        className,
      )}
    >
      {search ? <div className="w-full min-w-0 md:flex-1">{search}</div> : null}
      {fields ? (
        <div className="grid grid-cols-1 gap-3 md:flex md:flex-wrap md:items-end">
          {fields}
        </div>
      ) : null}
      {actions ? (
        <div className="grid grid-cols-1 gap-3 md:flex md:items-end">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
