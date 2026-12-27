"use client";

import { useRouter } from "@bprogress/next/app";
import { useRef, useState, type FormEvent } from "react";

import IconButton from "@/src/components/common/IconButton";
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
      <form role="search" onSubmit={handleSubmit} className="w-full">
        <Input
          ref={inputRef}
          type="search"
          variant="notebook"
          label={SEARCH_LABEL}
          hideLabel
          className="search-clearable"
          placeholder={PAGE_PLACEHOLDER}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          maxLength={SEARCH_QUERY_MAX_LENGTH}
          autoComplete="off"
          enterKeyHint="search"
          startAdornment={<SearchIcon className="size-5" />}
          endAdornment={
            value === "" ? undefined : (
              <IconButton
                label="پاک کردن جستجو"
                size="icon-sm"
                onClick={handleClear}
              >
                <CloseIcon />
              </IconButton>
            )
          }
        />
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
        className="search-clearable"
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
            <IconButton
              label="پاک کردن جستجو"
              size="icon-sm"
              onClick={handleClear}
            >
              <CloseIcon />
            </IconButton>
          )
        }
      />
    </form>
  );
}
