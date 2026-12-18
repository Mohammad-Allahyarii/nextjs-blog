"use client";

import { useRef, useState, type ChangeEvent } from "react";

import Input, { type InputProps } from "@/src/components/common/input";
import Icon from "@/src/components/icons/icon";
import SearchIcon from "@/src/components/icons/search-icon";
import { cn } from "@/src/lib/utils/ui.utils";

export type SearchBoxProps = Omit<
  InputProps,
  "type" | "startAdornment" | "endAdornment"
> & {
  label: string;
};

type ClearableInput = Pick<HTMLInputElement, "value" | "focus"> & {
  form: Pick<HTMLFormElement, "requestSubmit"> | null;
};

/**
 * Clears the field, returns focus to it, and submits the form only when a
 * query is already applied, so the URL drops the old search.
 */
export function clearSearchInput(
  input: ClearableInput,
  appliedQuery: string | undefined,
): void {
  input.value = "";
  input.focus();

  if (appliedQuery) input.form?.requestSubmit();
}

export default function SearchBox({
  label,
  defaultValue,
  onChange,
  className,
  ...props
}: SearchBoxProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [hasValue, setHasValue] = useState(
    typeof defaultValue === "string" && defaultValue !== "",
  );

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setHasValue(event.currentTarget.value !== "");
    onChange?.(event);
  }

  function handleClear() {
    const input = inputRef.current;
    if (input === null) return;

    clearSearchInput(
      input,
      typeof defaultValue === "string" ? defaultValue : undefined,
    );
    setHasValue(false);
  }

  return (
    <Input
      ref={inputRef}
      type="search"
      label={label}
      className={cn("search-clearable", className)}
      defaultValue={defaultValue}
      onChange={handleChange}
      startAdornment={<SearchIcon className="size-5" />}
      endAdornment={
        hasValue ? (
          <button
            type="button"
            aria-label="پاک کردن جستجو"
            onClick={handleClear}
            className="focus-ring motion-fast grid size-8 place-items-center rounded-control text-muted-foreground hover:bg-surface-muted hover:text-foreground"
          >
            <Icon name="close" className="size-4" />
          </button>
        ) : undefined
      }
      {...props}
    />
  );
}
