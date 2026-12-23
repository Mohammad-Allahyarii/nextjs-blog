"use client";

import FilterSubmitButton from "@/src/components/common/filter-submit-button";
import FilterBar from "@/src/components/ui/filter-bar";
import FilterForm from "@/src/components/ui/filter-form";
import SearchBox from "@/src/components/ui/search-box";
import StatusTabs, {
  type StatusTabItem,
} from "@/src/components/ui/status-tabs";
import type { PostStatus } from "@/src/generated/prisma/enums";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";
import { STAFF_POSTS_PATH } from "@/src/lib/constants/staff-post-routes.constants";
import { getStaffPostsHref } from "@/src/lib/utils/post-list-hrefs";
import { cn } from "@/src/lib/utils/ui.utils";

const ALL_STATUS_LABEL = "همه‌ی وضعیت‌ها";

const STATUS_TABS: readonly {
  key: string;
  label: string;
  status?: PostStatus;
}[] = [
  { key: "all", label: ALL_STATUS_LABEL },
  ...(Object.keys(POST_STATUS_LABELS) as PostStatus[]).map((status) => ({
    key: status,
    label: POST_STATUS_LABELS[status],
    status,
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

  const tabs: StatusTabItem[] = STATUS_TABS.map((tab) => ({
    key: tab.key,
    label: tab.label,
    href: getStaffPostsHref({ status: tab.status, q: query || undefined }),
    active: tab.status === defaultStatus,
  }));

  return (
    <div className={cn("flex flex-col", className)}>
      <div className="border-b border-border px-card">
        <StatusTabs
          ariaLabel="فیلتر وضعیت مقاله‌ها"
          items={tabs}
          className="border-b-0"
        />
      </div>

      <div className="border-b border-border bg-surface-notebook px-card py-3">
        <FilterForm
          action={STAFF_POSTS_PATH}
          stateKey={JSON.stringify([query, status])}
          preservedParams={{ status: defaultStatus }}
        >
          <FilterBar
            search={
              <SearchBox
                name="q"
                label="جستجو"
                hideLabel
                placeholder="جستجو در عنوان مقاله‌ها"
                defaultValue={query}
              />
            }
            actions={
              <FilterSubmitButton variant="secondary">
                اعمال فیلتر
              </FilterSubmitButton>
            }
          />
        </FilterForm>
      </div>
    </div>
  );
}
