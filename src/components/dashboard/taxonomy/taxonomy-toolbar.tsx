import type { ReactNode } from "react";
import FilterForm, {
  type PreservedParams,
} from "@/src/components/ui/filter-form";
import SearchBox from "@/src/components/ui/search-box";
import { cn } from "@/src/lib/utils/ui.utils";

type TaxonomyToolbarProps = {
  /** Path of the page that renders this toolbar. */
  action: string;
  searchLabel: string;
  createSlot: ReactNode;
  defaultQuery?: string;
  /** Other list filters that must survive a new search. */
  preservedParams?: PreservedParams;
  className?: string;
};

export default function TaxonomyToolbar({
  action,
  searchLabel,
  createSlot,
  defaultQuery,
  preservedParams,
  className,
}: TaxonomyToolbarProps) {
  const query = defaultQuery ?? "";

  return (
    <div
      className={cn(
        "flex flex-col gap-3 md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <FilterForm
        action={action}
        stateKey={JSON.stringify([query, preservedParams ?? {}])}
        preservedParams={preservedParams}
        className="w-full md:max-w-sm"
      >
        <SearchBox
          name="q"
          label={searchLabel}
          hideLabel
          placeholder="نام یا نشانه‌ی آدرس"
          defaultValue={query}
        />
      </FilterForm>

      <div className="flex items-center gap-2">{createSlot}</div>
    </div>
  );
}
