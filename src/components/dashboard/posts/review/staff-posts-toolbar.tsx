"use client";

import FilterSubmitButton from "@/src/components/common/filter-submit-button";
import FilterForm from "@/src/components/ui/filter-form";
import SearchBox from "@/src/components/ui/search-box";
import Select, { type SelectOption } from "@/src/components/ui/select";
import type { PostStatus } from "@/src/generated/prisma/enums";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";
import { STAFF_POSTS_PATH } from "@/src/lib/constants/staff-post-routes.constants";
import { cn } from "@/src/lib/utils/ui.utils";

const statusOptions: SelectOption[] = [
  { value: "", label: "همه‌ی وضعیت‌ها" },
  ...Object.entries(POST_STATUS_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
];

type StaffPostsToolbarProps = {
  defaultQuery?: string;
  defaultStatus?: PostStatus;
  className?: string;
};

export default function StaffPostsToolbar({
  defaultQuery,
  defaultStatus,
  className,
}: StaffPostsToolbarProps) {
  const query = defaultQuery ?? "";
  const status = defaultStatus ?? "";

  return (
    <FilterForm
      action={STAFF_POSTS_PATH}
      stateKey={JSON.stringify([query, status])}
      className={cn("flex flex-col gap-3 md:flex-row md:items-end", className)}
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

      <div className="grid grid-cols-2 gap-3 md:flex md:items-end">
        <Select
          name="status"
          label="وضعیت"
          hideLabel
          defaultValue={status}
          options={statusOptions}
          className="md:w-44 col-span-2"
        />

        <FilterSubmitButton
          className="col-span-2 md:col-auto"
          variant="secondary"
        >
          اعمال فیلتر
        </FilterSubmitButton>
      </div>
    </FilterForm>
  );
}
