import Link from "next/link";

import { ButtonLink } from "@/src/components/common/Button";
import FilterSubmitButton from "@/src/components/common/filter-submit-button";
import DateField from "@/src/components/ui/date-field";
import CloseIcon from "@/src/components/icons/close-icon";
import Badge from "@/src/components/ui/badge";
import FilterBar from "@/src/components/ui/filter-bar";
import FilterForm from "@/src/components/ui/filter-form";
import Select, { type SelectOption } from "@/src/components/ui/select";
import {
  AUDIT_ACTIONS,
  AUDIT_TARGET_TYPES,
} from "@/src/lib/constants/audit.constants";
import {
  AUDIT_ACTION_LABELS,
  AUDIT_TARGET_TYPE_LABELS,
} from "@/src/lib/constants/audit-log.constants";
import { buildAuditLogHref } from "@/src/lib/utils/audit-log-hrefs";
import { cn } from "@/src/lib/utils/ui.utils";
import type { AuditLogSearchParams } from "@/src/lib/validations/audit-log.schema";

const actionOptions: SelectOption[] = [
  { value: "", label: "همه‌ی فعالیت‌ها" },
  ...AUDIT_ACTIONS.map((action) => ({
    value: action,
    label: AUDIT_ACTION_LABELS[action],
  })),
];

const targetTypeOptions: SelectOption[] = [
  { value: "", label: "همه‌ی هدف‌ها" },
  ...AUDIT_TARGET_TYPES.map((targetType) => ({
    value: targetType,
    label: AUDIT_TARGET_TYPE_LABELS[targetType],
  })),
];

type AuditLogToolbarProps = {
  /** Path of the page that renders this toolbar. */
  action: string;
  params: AuditLogSearchParams;
  className?: string;
};

type FilterChip = {
  key: string;
  label: string;
  value: string;
  removeHref: string;
};

export default function AuditLogToolbar({
  action,
  params,
  className,
}: AuditLogToolbarProps) {
  const { actor, action: actionFilter, targetType, targetId, from, to } = params;

  // actor and targetId have no input of their own: they only arrive from a
  // table link and are removed here, one at a time.
  const chips: FilterChip[] = [];

  if (actor) {
    chips.push({
      key: "actor",
      label: "کاربر",
      value: actor,
      removeHref: buildAuditLogHref(params, { actor: undefined }),
    });
  }

  if (targetId) {
    chips.push({
      key: "target",
      label: "هدف",
      value: targetId,
      removeHref: buildAuditLogHref(params, {
        targetType: undefined,
        targetId: undefined,
      }),
    });
  }

  const hasActiveFilters = Boolean(
    actor || actionFilter || targetType || targetId || from || to,
  );

  return (
    <FilterForm
      action={action}
      stateKey={JSON.stringify([actionFilter, targetType, from, to])}
      preservedParams={{ actor, targetId }}
      className={cn("flex flex-col gap-3", className)}
    >
      <FilterBar
        fields={
          <>
            <Select
              name="action"
              label="فعالیت"
              hideLabel
              defaultValue={actionFilter ?? ""}
              options={actionOptions}
              className="md:w-48"
            />
            <Select
              name="targetType"
              label="نوع هدف"
              hideLabel
              defaultValue={targetType ?? ""}
              options={targetTypeOptions}
              className="md:w-40"
            />
            <DateField
              name="from"
              label="از تاریخ"
              defaultValue={from ?? ""}
              maxDay={to ?? undefined}
              className="md:w-40"
            />
            <DateField
              name="to"
              label="تا تاریخ"
              defaultValue={to ?? ""}
              minDay={from ?? undefined}
              className="md:w-40"
            />
          </>
        }
        actions={
          <>
            <FilterSubmitButton variant="secondary">
              اعمال فیلتر
            </FilterSubmitButton>
            {hasActiveFilters ? (
              <ButtonLink href={action}>پاک کردن فیلترها</ButtonLink>
            ) : null}
          </>
        }
      />

      {chips.length > 0 ? (
        <ul className="flex flex-wrap items-center gap-2 max-lg:gap-4">
          {chips.map((chip) => (
            <li key={chip.key}>
              <Badge variant="neutral">
                <span className="truncate">
                  {chip.label}:{" "}
                  <span dir="ltr" className="text-label-sm">
                    {chip.value}
                  </span>
                </span>
                <Link
                  href={chip.removeHref}
                  aria-label={`حذف فیلتر ${chip.label}`}
                  className="focus-ring motion-fast relative -me-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-chip p-0.5 text-muted-foreground hover:text-foreground max-lg:after:absolute max-lg:after:-inset-2.5 max-lg:after:content-['']"
                >
                  <CloseIcon className="size-3" />
                </Link>
              </Badge>
            </li>
          ))}
        </ul>
      ) : null}
    </FilterForm>
  );
}
