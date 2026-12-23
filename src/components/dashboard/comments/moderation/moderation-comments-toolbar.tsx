import FilterSubmitButton from "@/src/components/common/filter-submit-button";
import FilterBar from "@/src/components/ui/filter-bar";
import FilterForm from "@/src/components/ui/filter-form";
import SearchBox from "@/src/components/ui/search-box";
import StatusTabs, {
  type StatusTabItem,
} from "@/src/components/ui/status-tabs";
import type { CommentStatus } from "@/src/generated/prisma/enums";
import { COMMENT_MODERATION_PATH } from "@/src/lib/constants/comment-moderation.constants";
import { COMMENT_STATUS_LABELS } from "@/src/lib/constants/comment-status.constants";
import { getCommentModerationHref } from "@/src/lib/utils/comment-moderation.utils";

const STATUS_TABS: readonly CommentStatus[] = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "SPAM",
];

const DELETED_TAB_LABEL = "حذف‌شده";

type ModerationCommentsToolbarProps = {
  status: CommentStatus;
  deleted: boolean;
  q?: string;
};

export default function ModerationCommentsToolbar({
  status,
  deleted,
  q,
}: ModerationCommentsToolbarProps) {
  // Tabs are plain links, so the whole filter lives in the URL.
  const tabs: StatusTabItem[] = [
    ...STATUS_TABS.map((value) => ({
      key: value,
      label: COMMENT_STATUS_LABELS[value],
      href: getCommentModerationHref({ status: value, q }),
      active: !deleted && status === value,
    })),
    {
      key: "deleted",
      label: DELETED_TAB_LABEL,
      href: getCommentModerationHref({ deleted: true, q }),
      active: deleted,
    },
  ];

  return (
    <div className="flex flex-col">
      <div className="border-b border-border px-card">
        <StatusTabs
          ariaLabel="فیلتر وضعیت دیدگاه‌ها"
          items={tabs}
          className="border-b-0"
        />
      </div>

      <div className="border-b border-border bg-surface-notebook px-card py-3">
        <FilterForm
          action={COMMENT_MODERATION_PATH}
          stateKey={JSON.stringify([q, status, deleted])}
          preservedParams={{
            deleted: deleted ? "1" : undefined,
            status: deleted ? undefined : status,
          }}
        >
          <FilterBar
            search={
              <SearchBox
                name="q"
                label="جستجو"
                hideLabel
                placeholder="جستجو در متن، نام یا ایمیل نویسنده"
                defaultValue={q ?? ""}
              />
            }
            actions={
              <FilterSubmitButton variant="secondary">جستجو</FilterSubmitButton>
            }
          />
        </FilterForm>
      </div>
    </div>
  );
}
