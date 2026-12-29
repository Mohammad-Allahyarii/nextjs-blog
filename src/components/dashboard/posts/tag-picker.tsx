"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import { Button } from "@/src/components/common/Button";
import FormError from "@/src/components/common/form-error";
import Chip from "@/src/components/ui/chip";
import { usePopoverPosition } from "@/src/components/ui/use-popover-position";
import {
  isValidTagName,
  normalizeTagName,
  parseTagInput,
  tagKey,
} from "@/src/lib/utils/tag-key";
import { cn } from "@/src/lib/utils/ui.utils";

const LEGEND = "برچسب‌ها";
const ADD_PLACEHOLDER = "افزودن برچسب...";
const ADD_LABEL = "افزودن";
const HELPER_TEXT =
  "برچسب دلخواهت را بنویس و Enter بزن. پیشنهادها اختیاری‌اند.";
const NO_MATCH_MESSAGE = "برچسبی پیدا نشد. با Enter ساخته می‌شود.";
const REMOVE_LABEL_PREFIX = "حذف برچسب";

export const TAG_INVALID_MESSAGE = "این برچسب معتبر نیست.";
export const TAG_DUPLICATE_MESSAGE = "این برچسب قبلاً انتخاب شده است.";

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

/** True for typed text that can never become a tag; an empty field is fine. */
export function isTagQueryInvalid(query: string): boolean {
  const name = normalizeTagName(query);
  return name !== "" && !isValidTagName(name);
}

/** Why the typed text cannot become another tag, or null when it can or the
 *  repeated tag is reported but never added.
 */
export function getTagInputProblem(
  selected: readonly SelectedTag[],
  query: string,
): string | null {
  if (isTagQueryInvalid(query)) {
    return TAG_INVALID_MESSAGE;
  }

  const key = tagKey(normalizeTagName(query));
  if (key === "") {
    return null;
  }

  return selected.some((tag) => tag.key === key)
    ? TAG_DUPLICATE_MESSAGE
    : null;
}

/** The typed name that a submit still carries as a tag: it is valid, not
 *  selected yet, and the selection is below the cap.
 */
export function getPendingTag(
  selected: readonly SelectedTag[],
  query: string,
  maxSelected: number,
): string | null {
  if (selected.length >= maxSelected) return null;
  if (getTagInputProblem(selected, query) !== null) return null;

  const name = normalizeTagName(query);
  return name === "" ? null : name;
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
  const helperId = `${listboxId}-helper`;
  const problemId = `${listboxId}-problem`;
  const errorId = `${listboxId}-error`;
  const inputRef = useRef<HTMLInputElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const listboxRef = useRef<HTMLUListElement>(null);
  const [selected, setSelected] = useState<SelectedTag[]>(() =>
    addTypedTags([], defaultSelected, maxSelected),
  );
  const [query, setQuery] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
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
  // A valid name still in the field travels with the form, so a submit keeps it.
  const pendingName = getPendingTag(selected, query, maxSelected);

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

  usePopoverPosition({
    open: isListVisible,
    triggerRef: anchorRef,
    panelRef: listboxRef,
    gap: 4,
    strategy: "absolute",
  });

  // Invalid text blocks the submit of the post form, not only the add button.
  useEffect(() => {
    const form = inputRef.current?.closest("form");
    if (!form) return;

    function handleSubmit(event: Event) {
      if (!isTagQueryInvalid(query)) return;

      // The post form dispatches its action by hand, so the event must not
      // reach it, and the browser must not submit either.
      event.preventDefault();
      event.stopPropagation();
      setProblem(TAG_INVALID_MESSAGE);
    }

    form.addEventListener("submit", handleSubmit, true);
    return () => form.removeEventListener("submit", handleSubmit, true);
  }, [query]);

  function commit(names: readonly string[]) {
    setSelected((current) => addTypedTags(current, names, maxSelected));
    setQuery("");
    setProblem(null);
    setActiveIndex(0);
  }

  /** The add button and Enter share this path. */
  function addTyped() {
    const issue = getTagInputProblem(selected, query);
    if (issue !== null) {
      setProblem(issue);
      inputRef.current?.focus();
      return;
    }

    if (!isAtLimit) {
      commit([query]);
    }

    // The field keeps the focus, so the next tag can be typed right away.
    inputRef.current?.focus();
  }

  function removeTag(key: string) {
    setSelected((current) => current.filter((tag) => tag.key !== key));
  }

  function handleChange(value: string) {
    setProblem(null);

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

      const issue = getTagInputProblem(selected, query);
      if (issue !== null) {
        setProblem(issue);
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

  const describedBy = [
    helperId,
    problem === null ? null : problemId,
    error === undefined ? null : errorId,
  ]
    .filter((value): value is string => value !== null)
    .join(" ");

  return (
    <fieldset
      className="flex min-w-0 flex-col gap-2"
      aria-describedby={describedBy}
    >
      <legend className="flex w-full items-baseline justify-between gap-3 text-label-md text-foreground">
        <span>{LEGEND}</span>
        <span dir="ltr" className="text-label-sm text-subtle-foreground">
          {`${selected.length} / ${maxSelected}`}
        </span>
      </legend>

      <div className="flex min-w-0 flex-col gap-2">
        {/* The name still in the field is part of the payload of a submit. */}
        {pendingName === null ? null : (
          <input
            type="hidden"
            name="tagNames"
            value={pendingName}
            data-pending-tag="true"
          />
        )}

        {/* Compound field: the shell draws the single ring on focus-within. */}
        <div
          className={cn(
            "flex min-w-0 flex-wrap items-center gap-1.5 rounded-control border bg-surface p-2 motion-fast",
            problem !== null || error !== undefined
              ? "border-danger field-ring-error"
              : "border-border hover:not-focus-within:border-border-strong field-ring",
          )}
        >
          {selected.length > 0 ? (
            <ul className="flex min-w-0 flex-wrap gap-1.5">
              {selected.map((tag) => (
                <li key={tag.key} className="min-w-0 max-w-full">
                  <input type="hidden" name="tagNames" value={tag.name} />
                  <Chip
                    variant="input"
                    onRemove={() => removeTag(tag.key)}
                    removeLabel={`${REMOVE_LABEL_PREFIX} ${tag.name}`}
                  >
                    <span className="min-w-0 whitespace-normal break-words">
                      {tag.name}
                    </span>
                  </Chip>
                </li>
              ))}
            </ul>
          ) : null}

          <div ref={anchorRef} className="relative min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-2">
              <input
                ref={inputRef}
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
                aria-invalid={problem !== null || error !== undefined || undefined}
                aria-describedby={describedBy}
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
                className="h-control-sm max-lg:h-control-touch min-w-0 flex-1 rounded-control border-0 bg-transparent px-1 text-body-md text-foreground outline-none motion-fast placeholder:text-subtle-foreground max-lg:text-body-lg disabled:cursor-not-allowed disabled:text-subtle-foreground disabled:opacity-60"
              />

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addTyped}
                disabled={normalizeTagName(query) === "" || isAtLimit}
                className="shrink-0"
              >
                {ADD_LABEL}
              </Button>
            </div>

            {isListVisible ? (
              <ul
                ref={listboxRef}
                id={listboxId}
                role="listbox"
                className="absolute z-20 max-h-56 w-full overflow-y-auto overscroll-contain rounded-control border border-border bg-surface p-1 shadow-card"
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
                        "flex min-h-control-touch cursor-pointer items-center rounded-control px-3 py-2 text-body-sm text-foreground motion-fast hover:bg-surface-muted lg:min-h-control-sm",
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

        <p id={helperId} className="text-body-sm text-subtle-foreground">
          {HELPER_TEXT}
        </p>

        {problem === null ? null : (
          <FormError id={problemId}>{problem}</FormError>
        )}
      </div>

      {error ? <FormError id={errorId}>{error}</FormError> : null}
    </fieldset>
  );
}
