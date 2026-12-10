import SearchBox from "@/src/components/ui/search-box";
import Select, { type SelectOption } from "@/src/components/ui/select";
import { cn } from "@/src/lib/utils/ui.utils";

// The design lists these topics, and the cached post list carries no category
// catalogue yet, so the labels stay static until categories get an endpoint.
const CATEGORIES = [
  "همه یادداشت‌ها",
  "جستارنامه",
  "فلسفه ادبیات",
  "روان‌شناسی نوشتن",
  "نقد ادبی",
  "کارگاه ویرایش",
];

const SORT_OPTIONS: SelectOption[] = [
  { value: "latest", label: "جدیدترین مقالات" },
  { value: "popular", label: "خواندنی‌ترین‌ها" },
  { value: "reading-time", label: "کوتاه‌ترین زمان مطالعه" },
];

const SECTION_ID = "blog-filters-heading";

export default function BlogFilters() {
  return (
    <section aria-labelledby={SECTION_ID} className="flex flex-col gap-8">
      <h2 id={SECTION_ID} className="sr-only">
        جستجو و فیلتر مقاله‌ها
      </h2>

      {/* TODO(logic): submit the search and sort into searchParams */}
      <form
        role="search"
        className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-6"
      >
        <SearchBox
          label="جستجو در مقاله‌ها"
          hideLabel
          placeholder="جستجو در میان عنوان‌ها، نویسندگان و مفاهیم..."
          className="w-full md:max-w-sm"
        />
        <Select
          label="مرتب‌سازی"
          hideLabel
          options={SORT_OPTIONS}
          defaultValue="latest"
          className="w-full md:w-64"
        />
      </form>

      <ul className="flex items-center gap-3 overflow-x-auto pb-2">
        {CATEGORIES.map((category, index) => (
          <li key={category} className="shrink-0">
            {/* TODO(logic): filter the list by category */}
            <button
              type="button"
              aria-pressed={index === 0}
              className={cn(
                "h-9 rounded-chip px-4 text-body-sm motion-fast focus-ring",
                index === 0
                  ? "bg-foreground font-medium text-background"
                  : "bg-surface text-muted-foreground shadow-card hover:bg-surface-muted",
              )}
            >
              {category}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
