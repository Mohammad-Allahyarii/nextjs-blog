import StatusTabs, {
  type StatusTabItem,
} from "@/src/components/ui/status-tabs";

export type TagSuggestedFilterValue = "all" | "yes" | "no";

const OPTIONS: { value: TagSuggestedFilterValue; label: string }[] = [
  { value: "all", label: "همه" },
  { value: "yes", label: "پیشنهادشده" },
  { value: "no", label: "پیشنهادنشده" },
];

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
  const items: StatusTabItem[] = OPTIONS.map((option) => ({
    key: option.value,
    label: option.label,
    href: buildHref(option.value, query),
    active: option.value === current,
  }));

  return (
    <StatusTabs
      ariaLabel="فیلتر وضعیت پیشنهاد"
      items={items}
      className="border-b-0"
    />
  );
}
