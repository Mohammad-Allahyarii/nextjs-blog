import FilterSubmitButton from "@/src/components/common/filter-submit-button";
import FilterBar from "@/src/components/ui/filter-bar";
import FilterForm, {
  type PreservedParams,
} from "@/src/components/ui/filter-form";
import SearchBox from "@/src/components/ui/search-box";
import { cn } from "@/src/lib/utils/ui.utils";

type TaxonomyToolbarProps = {
  /** Path of the page that renders this toolbar. */
  action: string;
  searchLabel: string;
  defaultQuery?: string;
  /** Other list filters that must survive a new search. */
  preservedParams?: PreservedParams;
  className?: string;
};

/** Notebook search row at the top of a taxonomy list card. */
export default function TaxonomyToolbar({
  action,
  searchLabel,
  defaultQuery,
  preservedParams,
  className,
}: TaxonomyToolbarProps) {
  const query = defaultQuery ?? "";

  return (
    <div
      className={cn(
        "border-b border-border bg-surface-notebook px-card py-3",
        className,
      )}
    >
      <FilterForm
        action={action}
        stateKey={JSON.stringify([query, preservedParams ?? {}])}
        preservedParams={preservedParams}
      >
        <FilterBar
          search={
            <SearchBox
              name="q"
              label={searchLabel}
              hideLabel
              placeholder="نام یا نشانه‌ی آدرس"
              defaultValue={query}
            />
          }
          actions={
            <FilterSubmitButton variant="secondary">جستجو</FilterSubmitButton>
          }
        />
      </FilterForm>
    </div>
  );
}
