"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";

import FormError from "@/src/components/common/form-error";
import CloseIcon from "@/src/components/icons/close-icon";
import {
  isValidTagName,
  normalizeTagName,
  parseTagInput,
  tagKey,
} from "@/src/lib/utils/tag-key";
import { cn } from "@/src/lib/utils/ui.utils";

const LEGEND = "برچسب‌ها";
const ADD_PLACEHOLDER = "افزودن برچسب...";
const NO_MATCH_MESSAGE = "برچسبی پیدا نشد. با Enter ساخته می‌شود.";
const REMOVE_LABEL_PREFIX = "حذف برچسب";

type TagOption = { name: string };

export type SelectedTag = { key: string; name: string };

type ListRow = { name: string; isNew: boolean };

/** Unselected suggestions whose key contains the key of the query. */
export function filterTagOptions(
  options: readonly TagOption[],
  selectedKeys: ReadonlySet<string>,
  query: string,
): TagOption[] {
  const queryKey = tagKey(normalizeTagName(query));

  return options.filter((option) => {
    const key = tagKey(option.name);
    if (selectedKeys.has(key)) {
      return false;
    }

    if (queryKey === "") {
      return true;
    }

    return key.includes(queryKey);
  });
}

/**
 * Adds typed names to the selection. Each name is normalized, an invalid or
 * repeated key is skipped, and the cap is respected.
 */
export function addTypedTags(
  selected: readonly SelectedTag[],
  names: readonly string[],
  maxSelected: number,
): SelectedTag[] {
  const next = [...selected];
  const keys = new Set(next.map((tag) => tag.key));

  for (const raw of names) {
    if (next.length >= maxSelected) break;

    const name = normalizeTagName(raw);
    if (!isValidTagName(name)) continue;

    const key = tagKey(name);
    if (key === "" || keys.has(key)) continue;

    keys.add(key);
    next.push({ key, name });
  }

  return next;
}

type TagPickerProps = {
  /** Suggested tags only; a tag already on the post is added by the caller. */
  options: readonly TagOption[];
  /** Display names of the tags the post already has. */
  defaultSelected: readonly string[];
  maxSelected: number;
  error?: string;
};

export default function TagPicker({
  options,
  defaultSelected,
  maxSelected,
  error,
}: TagPickerProps) {
  const listboxId = useId();
  const [selected, setSelected] = useState<SelectedTag[]>(() =>
    addTypedTags([], defaultSelected, maxSelected),
  );
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  // An input method owns the keys until it finishes the composition.
  const isComposing = useRef(false);

  const selectedKeys = useMemo(
    () => new Set(selected.map((tag) => tag.key)),
    [selected],
  );
  const matches = useMemo(
    () => filterTagOptions(options, selectedKeys, query),
    [options, selectedKeys, query],
  );

  const isAtLimit = selected.length >= maxSelected;

  // The typed name is offered as a new tag when no suggestion has its key.
  const rows = useMemo<ListRow[]>(() => {
    const list: ListRow[] = matches.map((option) => ({
      name: option.name,
      isNew: false,
    }));

    if (isAtLimit) return list;

    const typed = parseTagInput(query).find((name) => {
      const key = tagKey(name);
      return (
        !selectedKeys.has(key) &&
        !options.some((option) => tagKey(option.name) === key)
      );
    });

    return typed === undefined ? list : [{ name: typed, isNew: true }, ...list];
  }, [matches, isAtLimit, options, query, selectedKeys]);

  const isListVisible = isOpen && !isAtLimit;
  const activeRow = isListVisible ? rows[activeIndex] : undefined;

  function commit(names: readonly string[]) {
    setSelected((current) => addTypedTags(current, names, maxSelected));
    setQuery("");
    setActiveIndex(0);
  }

  function removeTag(key: string) {
    setSelected((current) => current.filter((tag) => tag.key !== key));
  }

  function handleChange(value: string) {
    if (/[,،]/u.test(value)) {
      const parts = value.split(/[,،]/u);
      const rest = parts.pop() ?? "";

      commit(parts.flatMap((part) => parseTagInput(part)));
      setQuery(rest);
      setIsOpen(true);
      return;
    }

    setQuery(value);
    setActiveIndex(0);
    setIsOpen(true);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || isComposing.current) return;

    if (event.key === "Enter" || event.key === "," || event.key === "،") {
      // The field lives inside the post form: this key must never submit it.
      event.preventDefault();

      if (event.key === "Enter" && activeRow !== undefined) {
        commit([activeRow.name]);
        return;
      }

      commit([query]);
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

      if (rows.length === 0) {
        return;
      }

      const step = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((current) => (current + step + rows.length) % rows.length);
    }
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="flex w-full items-baseline justify-between gap-3 text-body-sm font-medium text-foreground">
        <span>{LEGEND}</span>
        <span dir="ltr" className="text-label font-normal text-muted-foreground">
          {`${selected.length} / ${maxSelected}`}
        </span>
      </legend>

      <div className="flex flex-col gap-2">
        {selected.length > 0 ? (
          <ul className="flex flex-wrap gap-1.5">
            {selected.map((tag) => (
              <li
                key={tag.key}
                className="inline-flex items-center gap-1 rounded-chip bg-surface-muted py-1 pe-1.5 ps-3 text-body-sm text-muted-foreground"
              >
                <input type="hidden" name="tagNames" value={tag.name} />
                <span>{tag.name}</span>
                <button
                  type="button"
                  aria-label={`${REMOVE_LABEL_PREFIX} ${tag.name}`}
                  onClick={() => removeTag(tag.key)}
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
              activeRow === undefined
                ? undefined
                : `${listboxId}-${activeIndex}`
            }
            placeholder={ADD_PLACEHOLDER}
            value={query}
            disabled={isAtLimit}
            onChange={(event) => handleChange(event.target.value)}
            onFocus={() => setIsOpen(true)}
            onBlur={() => setIsOpen(false)}
            onKeyDown={handleKeyDown}
            onCompositionStart={() => {
              isComposing.current = true;
            }}
            onCompositionEnd={(event) => {
              isComposing.current = false;
              setQuery(event.currentTarget.value);
            }}
            className="w-full rounded-control border border-border bg-surface px-3.5 py-2.5 text-body-sm text-foreground motion-fast placeholder:text-subtle-foreground focus-ring-soft disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-subtle-foreground disabled:opacity-60"
          />

          {isListVisible ? (
            <ul
              id={listboxId}
              role="listbox"
              className="absolute inset-x-0 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-control border border-border bg-surface p-1 shadow-card"
            >
              {rows.length === 0 ? (
                <li
                  role="presentation"
                  className="px-3 py-2 text-body-sm text-muted-foreground"
                >
                  {NO_MATCH_MESSAGE}
                </li>
              ) : (
                rows.map((row, index) => (
                  <li
                    key={`${row.isNew ? "new" : "option"}-${row.name}`}
                    id={`${listboxId}-${index}`}
                    role="option"
                    aria-selected={index === activeIndex}
                    onMouseDown={(event) => {
                      // Selecting must not blur the field first.
                      event.preventDefault();
                      commit([row.name]);
                    }}
                    className={cn(
                      "cursor-pointer rounded-control px-3 py-2 text-body-sm text-foreground motion-fast hover:bg-surface-muted",
                      index === activeIndex && "bg-surface-muted",
                    )}
                  >
                    {row.isNew ? `افزودن «${row.name}»` : row.name}
                  </li>
                ))
              )}
            </ul>
          ) : null}
        </div>
      </div>

      {error ? <FormError>{error}</FormError> : null}
    </fieldset>
  );
}
