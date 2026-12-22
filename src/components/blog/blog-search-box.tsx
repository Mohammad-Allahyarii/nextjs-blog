"use client";

import { useRouter } from "@bprogress/next/app";
import { useId, useRef, useState, type FormEvent } from "react";

import Input from "@/src/components/common/input";
import CloseIcon from "@/src/components/icons/close-icon";
import SearchIcon from "@/src/components/icons/search-icon";
import { SEARCH_QUERY_MAX_LENGTH } from "@/src/lib/constants/public-post.constants";
import {
  getSearchHref,
  isSearchableQuery,
} from "@/src/lib/utils/search.utils";

const SEARCH_LABEL = "جستجو در مقاله‌ها";
const ARCHIVE_PLACEHOLDER = "جستجو در عنوان، برچسب و دسته‌بندی…";
const PAGE_PLACEHOLDER = "دنبال چه می‌گردی؟";

type BlogSearchBoxProps = {
  /** The search of the current address, so the field starts filled. */
  query?: string | null;
  /**
   * `default` is the archive field; `page` is the large underlined field of
   * the search page design.
   */
  variant?: "default" | "page";
};

export default function BlogSearchBox({
  query = null,
  variant = "default",
}: BlogSearchBoxProps) {
  const router = useRouter();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  // The page keys this box by the query, so a new address mounts a fresh field
  // with the new words and no effect has to copy them in.
  const [value, setValue] = useState(query ?? "");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isSearchableQuery(value)) return;

    router.push(getSearchHref(value));
  }

  function handleClear() {
    setValue("");
    inputRef.current?.focus();
  }

  if (variant === "page") {
    return (
      <form role="search" onSubmit={handleSubmit} className="search-clearable w-full">
        <label htmlFor={inputId} className="sr-only">
          {SEARCH_LABEL}
        </label>
        <div className="flex items-center gap-2 border-b-2 border-primary pb-2 md:gap-4 md:pb-3">
          <SearchIcon className="size-5 shrink-0 text-primary md:size-7" />
          <input
            ref={inputRef}
            id={inputId}
            type="search"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder={PAGE_PLACEHOLDER}
            maxLength={SEARCH_QUERY_MAX_LENGTH}
            autoComplete="off"
            enterKeyHint="search"
            className="focus-ring min-h-11 w-full rounded-control bg-transparent p-0 text-title-lg text-foreground placeholder:text-subtle-foreground md:min-h-0 md:text-headline-lg"
          />
          {value === "" ? null : (
            <button
              type="button"
              aria-label="پاک کردن جستجو"
              onClick={handleClear}
              className="focus-ring motion-fast grid size-11 shrink-0 place-items-center rounded-full text-subtle-foreground hover:bg-surface-muted hover:text-primary md:size-9"
            >
              <CloseIcon className="size-4.5" />
            </button>
          )}
        </div>
      </form>
    );
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="w-full md:max-w-lg">
      <Input
        ref={inputRef}
        type="search"
        variant="notebook"
        label={SEARCH_LABEL}
        className="search-clearable outline-0"
        hideLabel
        placeholder={ARCHIVE_PLACEHOLDER}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        maxLength={SEARCH_QUERY_MAX_LENGTH}
        autoComplete="off"
        enterKeyHint="search"
        startAdornment={<SearchIcon className="size-5" />}
        endAdornment={
          value === "" ? undefined : (
            <button
              type="button"
              aria-label="پاک کردن جستجو"
              onClick={handleClear}
              className="focus-ring motion-fast grid size-9 place-items-center rounded-control text-muted-foreground hover:bg-surface-muted hover:text-foreground"
            >
              <CloseIcon className="size-4" />
            </button>
          )
        }
      />
    </form>
  );
}
