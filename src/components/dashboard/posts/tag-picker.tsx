"use client";

import { useState } from "react";

import FormError from "@/src/components/common/form-error";
import { cn } from "@/src/lib/utils/ui.utils";

const LEGEND = "برچسب‌ها";
const EMPTY_OPTIONS_MESSAGE = "هنوز برچسبی تعریف نشده است.";

type TagOption = { id: number; name: string };

type TagPickerProps = {
  options: readonly TagOption[];
  defaultSelectedIds: readonly number[];
  maxSelected: number;
  error?: string;
};

export default function TagPicker({
  options,
  defaultSelectedIds,
  maxSelected,
  error,
}: TagPickerProps) {
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<number>>(
    () => new Set(defaultSelectedIds),
  );

  const hasOptions = options.length > 0;
  const isAtLimit = selectedIds.size >= maxSelected;

  function handleToggle(id: number, checked: boolean) {
    setSelectedIds((current) => {
      const next = new Set(current);

      if (checked) {
        next.add(id);
      } else {
        next.delete(id);
      }

      return next;
    });
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="flex w-full items-baseline justify-between gap-3 text-body-sm font-medium text-foreground">
        <span>{LEGEND}</span>
        {hasOptions ? (
          <span dir="ltr" className="text-label font-normal text-muted-foreground">
            {`${selectedIds.size} / ${maxSelected}`}
          </span>
        ) : null}
      </legend>

      {hasOptions ? (
        <div className="flex flex-wrap gap-2">
          {options.map((option) => {
            const isSelected = selectedIds.has(option.id);
            const isDisabled = !isSelected && isAtLimit;

            return (
              <label key={option.id} className="inline-flex">
                <input
                  type="checkbox"
                  name="tagIds"
                  value={option.id}
                  checked={isSelected}
                  disabled={isDisabled}
                  onChange={(event) =>
                    handleToggle(option.id, event.target.checked)
                  }
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "cursor-pointer rounded-chip px-3 py-1 text-body-sm select-none motion-fast",
                    "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary",
                    isSelected
                      ? "bg-primary-soft text-primary-soft-foreground"
                      : "bg-surface-muted text-muted-foreground",
                    isDisabled && "cursor-not-allowed opacity-60",
                  )}
                >
                  {option.name}
                </span>
              </label>
            );
          })}
        </div>
      ) : (
        <p className="text-body-sm text-muted-foreground">
          {EMPTY_OPTIONS_MESSAGE}
        </p>
      )}

      {error ? <FormError>{error}</FormError> : null}
    </fieldset>
  );
}
