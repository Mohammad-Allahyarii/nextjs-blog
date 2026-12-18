import { ButtonLink } from "@/src/components/common/Button";
import FilterSubmitButton from "@/src/components/common/filter-submit-button";
import FilterBar from "@/src/components/ui/filter-bar";
import FilterForm from "@/src/components/ui/filter-form";
import SearchBox from "@/src/components/ui/search-box";
import StatusTabs, {
  type StatusTabItem,
} from "@/src/components/ui/status-tabs";
import type { PostStatus } from "@/src/generated/prisma/enums";
import {
  NEW_POST_PATH,
  POSTS_PATH,
} from "@/src/lib/constants/post-routes.constants";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";
import { getPostsHref } from "@/src/lib/utils/post-list-hrefs";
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

  const tabs: StatusTabItem[] = STATUS_TABS.map((tab) => ({
    key: tab.key,
    label: tab.label,
    href: getPostsHref({ status: tab.status, q: query || undefined }),
    active: tab.status === defaultStatus,
  }));

  return (
    <div
      className={cn(
        "flex flex-col gap-3 md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <StatusTabs ariaLabel="فیلتر وضعیت مقاله‌ها" items={tabs} />

        <FilterForm
          action={POSTS_PATH}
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

      {/* Hide "new post" button below lg where bottom nav is visible */}
      <div className="hidden items-center gap-2 lg:flex">
        <ButtonLink href={NEW_POST_PATH}>نوشته‌ی جدید</ButtonLink>
      </div>
    </div>
  );
}
