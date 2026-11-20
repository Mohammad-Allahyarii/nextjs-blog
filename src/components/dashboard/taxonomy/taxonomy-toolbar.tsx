import type { ReactNode } from "react";
import SearchBox from "@/src/components/ui/search-box";
import { cn } from "@/src/lib/utils/ui.utils";

type TaxonomyToolbarProps = {
  searchLabel: string;
  createSlot: ReactNode;
  defaultQuery?: string;
  className?: string;
};

export default function TaxonomyToolbar({
  searchLabel,
  createSlot,
  defaultQuery,
  className,
}: TaxonomyToolbarProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <form method="get" className="w-full md:max-w-sm">
        <SearchBox
          name="q"
          label={searchLabel}
          hideLabel
          placeholder="نام یا نشانه‌ی آدرس"
          defaultValue={defaultQuery ?? ""}
        />
      </form>

      <div className="flex items-center gap-2">{createSlot}</div>
    </div>
  );
}
