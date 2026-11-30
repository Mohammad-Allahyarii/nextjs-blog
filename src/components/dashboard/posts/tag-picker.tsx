"use client";

import { useId, useMemo, useState, type KeyboardEvent } from "react";

import FormError from "@/src/components/common/form-error";
import CloseIcon from "@/src/components/icons/close-icon";
import { cn } from "@/src/lib/utils/ui.utils";

const LEGEND = "برچسب‌ها";
const EMPTY_OPTIONS_MESSAGE = "هنوز برچسبی تعریف نشده است.";
const ADD_PLACEHOLDER = "افزودن برچسب...";
const NO_MATCH_MESSAGE = "برچسبی پیدا نشد.";
const REMOVE_LABEL_PREFIX = "حذف برچسب";

type TagOption = { id: number; name: string };

/** Unselected options whose name contains the query, compared case-insensitively. */
export function filterTagOptions(
  options: readonly TagOption[],
  selectedIds: ReadonlySet<number>,
  query: string,
): TagOption[] {
  const normalizedQuery = query.trim().toLowerCase();

  return options.filter((option) => {
    if (selectedIds.has(option.id)) {
      return false;
    }

    if (normalizedQuery === "") {
      return true;
    }

    return option.name.trim().toLowerCase().includes(normalizedQuery);
  });
}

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
  const listboxId = useId();
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<number>>(
    () => new Set(defaultSelectedIds),
  );
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const hasOptions = options.length > 0;
  const isAtLimit = selectedIds.size >= maxSelected;

  const selectedOptions = options.filter((option) => selectedIds.has(option.id));
  const matches = useMemo(
    () => filterTagOptions(options, selectedIds, query),
    [options, selectedIds, query],
  );

  const isListVisible = hasOptions && !isAtLimit && isOpen;
  const activeOption = isListVisible ? matches[activeIndex] : undefined;

  function selectOption(id: number) {
    setSelectedIds((current) => {
      if (current.has(id) || current.size >= maxSelected) {
        return current;
      }

      const next = new Set(current);
      next.add(id);
      return next;
    });
    setQuery("");
    setActiveIndex(0);
  }

  function removeOption(id: number) {
    setSelectedIds((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      // The field lives inside the post form: Enter must never submit it.
      event.preventDefault();

      if (activeOption !== undefined) {
        selectOption(activeOption.id);
      }

      return;
    }

    if (event.key === "Escape") {
      setIsOpen(false);
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();

      if (!isListVisible) {
        setIsOpen(true);
        return;
      }

      if (matches.length === 0) {
        return;
      }

      const step = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((current) => (current + step + matches.length) % matches.length);
    }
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
        <div className="flex flex-col gap-2">
          {selectedOptions.length > 0 ? (
            <ul className="flex flex-wrap gap-1.5">
              {selectedOptions.map((option) => (
                <li
                  key={option.id}
                  className="inline-flex items-center gap-1 rounded-chip bg-surface-muted py-1 pe-1.5 ps-3 text-body-sm text-muted-foreground"
                >
                  <input type="hidden" name="tagIds" value={option.id} />
                  <span>{option.name}</span>
                  <button
                    type="button"
                    aria-label={`${REMOVE_LABEL_PREFIX} ${option.name}`}
                    onClick={() => removeOption(option.id)}
                    className="flex items-center rounded-chip p-0.5 text-muted-foreground motion-fast hover:text-danger focus-ring"
                  >
                    <CloseIcon className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="relative">
            <input
              type="text"
              role="combobox"
              aria-label={LEGEND}
              aria-autocomplete="list"
              aria-expanded={isListVisible}
              aria-controls={listboxId}
              aria-activedescendant={
                activeOption === undefined
                  ? undefined
                  : `${listboxId}-${activeOption.id}`
              }
              placeholder={ADD_PLACEHOLDER}
              value={query}
              disabled={isAtLimit}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              onBlur={() => setIsOpen(false)}
              onKeyDown={handleKeyDown}
              className="w-full rounded-control border border-border bg-surface px-3.5 py-2.5 text-body-sm text-foreground motion-fast placeholder:text-subtle-foreground focus-ring-soft disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-subtle-foreground disabled:opacity-60"
            />

            {isListVisible ? (
              <ul
                id={listboxId}
                role="listbox"
                className="absolute inset-x-0 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-control border border-border bg-surface p-1 shadow-card"
              >
                {matches.length === 0 ? (
                  <li
                    role="presentation"
                    className="px-3 py-2 text-body-sm text-muted-foreground"
                  >
                    {NO_MATCH_MESSAGE}
                  </li>
                ) : (
                  matches.map((option, index) => (
                    <li
                      key={option.id}
                      id={`${listboxId}-${option.id}`}
                      role="option"
                      aria-selected={index === activeIndex}
                      onMouseDown={(event) => {
                        // Selecting must not blur the field first.
                        event.preventDefault();
                        selectOption(option.id);
                      }}
                      className={cn(
                        "cursor-pointer rounded-control px-3 py-2 text-body-sm text-foreground motion-fast hover:bg-surface-muted",
                        index === activeIndex && "bg-surface-muted",
                      )}
                    >
                      {option.name}
                    </li>
                  ))
                )}
              </ul>
            ) : null}
          </div>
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
