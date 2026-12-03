import Link from "next/link";

import FilterSubmitButton from "@/src/components/common/filter-submit-button";
import FilterForm from "@/src/components/ui/filter-form";
import SearchBox from "@/src/components/ui/search-box";
import type { CommentStatus } from "@/src/generated/prisma/enums";
import { COMMENT_MODERATION_PATH } from "@/src/lib/constants/comment-moderation.constants";
import { COMMENT_STATUS_LABELS } from "@/src/lib/constants/comment-status.constants";
import { getCommentModerationHref } from "@/src/lib/utils/comment-moderation.utils";
import { cn } from "@/src/lib/utils/ui.utils";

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
  const tabs = [
    ...STATUS_TABS.map((value) => ({
      label: COMMENT_STATUS_LABELS[value],
      href: getCommentModerationHref({ status: value, q }),
      active: !deleted && status === value,
    })),
    {
      label: DELETED_TAB_LABEL,
      href: getCommentModerationHref({ deleted: true, q }),
      active: deleted,
    },
  ];

  return (
    <div className="flex flex-col gap-3">
      <nav
        aria-label="فیلتر وضعیت دیدگاه‌ها"
        className="flex flex-wrap items-center gap-1 rounded-card border border-border bg-surface p-1"
      >
        {tabs.map((tab) => (
          <Link
            key={tab.label}
            href={tab.href}
            aria-current={tab.active ? "page" : undefined}
            className={cn(
              "focus-ring inline-flex h-9 items-center rounded-control px-3 text-body-sm motion-fast",
              tab.active
                ? "bg-primary-soft font-medium text-primary-soft-foreground"
                : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
            )}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      <FilterForm
        action={COMMENT_MODERATION_PATH}
        stateKey={JSON.stringify([q, status, deleted])}
        preservedParams={{
          deleted: deleted ? "1" : undefined,
          status: deleted ? undefined : status,
        }}
        className="flex flex-col gap-3 md:flex-row md:items-end"
      >
        <div className="w-full md:max-w-sm">
          <SearchBox
            name="q"
            label="جستجو"
            hideLabel
            placeholder="جستجو در متن، نام یا ایمیل نویسنده"
            defaultValue={q ?? ""}
          />
        </div>

        <FilterSubmitButton variant="secondary">جستجو</FilterSubmitButton>
      </FilterForm>
    </div>
  );
}
