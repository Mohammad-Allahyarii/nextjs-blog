import { ButtonLink } from "@/src/components/common/Button";
import FilterSubmitButton from "@/src/components/common/filter-submit-button";
import FilterForm from "@/src/components/ui/filter-form";
import SearchBox from "@/src/components/ui/search-box";
import Select, { type SelectOption } from "@/src/components/ui/select";
import type { PostStatus } from "@/src/generated/prisma/enums";
import {
  NEW_POST_PATH,
  POSTS_PATH,
} from "@/src/lib/constants/post-routes.constants";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";
import { cn } from "@/src/lib/utils/ui.utils";

const statusOptions: SelectOption[] = [
  { value: "", label: "همه‌ی_status‌ها" },
  ...Object.entries(POST_STATUS_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
];

type PostsToolbarProps = {
  defaultQuery?: string;
  defaultStatus?: PostStatus;
  className?: string;
};

export default function PostsToolbar({
  defaultQuery,
  defaultStatus,
  className,
}: PostsToolbarProps) {
  const query = defaultQuery ?? "";
  const status = defaultStatus ?? "";

  return (
    <div
      className={cn(
        "flex flex-col gap-3 md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <FilterForm
        action={POSTS_PATH}
        stateKey={JSON.stringify([query, status])}
        className="flex flex-col gap-3 md:flex-row md:items-end"
      >
        <div className="w-full md:max-w-sm">
          <SearchBox
            name="q"
            label="جستجو"
            hideLabel
            placeholder="جستجو در عنوان مقاله‌ها"
            defaultValue={query}
          />
        </div>

        <div className="flex flex-col md:flex-row gap-3 md:items-end">
          <Select
            name="status"
            label="وضعیت"
            hideLabel
            defaultValue={status}
            options={statusOptions}
            className="w-full md:w-44"
          />

          <FilterSubmitButton
            className="col-span-2 md:col-auto"
            variant="secondary"
          >
            اعمال فیلتر
          </FilterSubmitButton>
        </div>
      </FilterForm>

      {/* Hide "new post" button below lg where bottom nav is visible */}
      <div className="hidden items-center gap-2 lg:flex">
        <ButtonLink href={NEW_POST_PATH}>نوشته‌ی جدید</ButtonLink>
      </div>
    </div>
  );
}