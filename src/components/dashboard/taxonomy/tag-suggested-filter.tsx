import Link from "next/link";

import { cn } from "@/src/lib/utils/ui.utils";

export type TagSuggestedFilterValue = "all" | "yes" | "no";

const OPTIONS: { value: TagSuggestedFilterValue; label: string }[] = [
  { value: "all", label: "همه" },
  { value: "yes", label: "پیشنهادشده" },
  { value: "no", label: "پیشنهادنشده" },
];

const CHIP_CLASS =
  "inline-flex h-9 items-center rounded-chip px-4 text-body-sm motion-fast focus-ring";
const ACTIVE_CHIP_CLASS = "bg-foreground font-medium text-background";
const INACTIVE_CHIP_CLASS =
  "bg-surface text-muted-foreground shadow-card hover:bg-surface-muted";

/** The search term must survive a change of the suggested filter. */
function buildHref(value: TagSuggestedFilterValue, query?: string): string {
  const params = new URLSearchParams();

  if (query) params.set("q", query);
  if (value !== "all") params.set("suggested", value);

  const search = params.toString();
  return search ? `?${search}` : "?";
}

type TagSuggestedFilterProps = {
  current: TagSuggestedFilterValue;
  query?: string;
};

/** Switches the tag list between every tag, the suggestions and the rest. */
export default function TagSuggestedFilter({
  current,
  query,
}: TagSuggestedFilterProps) {
  return (
    <nav aria-label="فیلتر وضعیت پیشنهاد">
      <ul className="flex items-center gap-2 overflow-x-auto pb-2">
        {OPTIONS.map((option) => {
          const isActive = option.value === current;

          return (
            <li key={option.value} className="shrink-0">
              <Link
                href={buildHref(option.value, query)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  CHIP_CLASS,
                  isActive ? ACTIVE_CHIP_CLASS : INACTIVE_CHIP_CLASS,
                )}
              >
                {option.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
