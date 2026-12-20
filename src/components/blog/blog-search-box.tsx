"use client";

import { useRouter } from "@bprogress/next/app";
import { useRef, useState, type FormEvent } from "react";

import Input from "@/src/components/common/input";
import CloseIcon from "@/src/components/icons/close-icon";
import SearchIcon from "@/src/components/icons/search-icon";
import { SEARCH_QUERY_MAX_LENGTH } from "@/src/lib/constants/public-post.constants";
import {
  getBlogSearchHref,
  isSearchableQuery,
} from "@/src/lib/utils/search.utils";

const SEARCH_PLACEHOLDER = "جستجو در عنوان، برچسب و دسته‌بندی…";

type BlogSearchBoxProps = {
  /** The search of the current address, so the field starts filled. */
  query?: string | null;
};

export default function BlogSearchBox({ query = null }: BlogSearchBoxProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  // The page keys this box by the query, so a new address mounts a fresh field
  // with the new words and no effect has to copy them in.
  const [value, setValue] = useState(query ?? "");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isSearchableQuery(value)) return;

    router.push(getBlogSearchHref(value));
  }

  function handleClear() {
    setValue("");
    inputRef.current?.focus();
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="w-full md:max-w-lg">
      <Input
        ref={inputRef}
        type="search"
        variant="notebook"
        label="جستجو در مقاله‌ها"
        className="search-clearable"
        hideLabel
        placeholder={SEARCH_PLACEHOLDER}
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
