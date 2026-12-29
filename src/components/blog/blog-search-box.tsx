"use client";

import { useRouter } from "@bprogress/next/app";
import { useRef, useState, type FormEvent } from "react";

import { Button } from "@/src/components/common/Button";
import Input from "@/src/components/common/input";
import SearchIcon from "@/src/components/icons/search-icon";
import SearchClearButton from "@/src/components/ui/search-clear-button";
import { SEARCH_PATH } from "@/src/lib/constants/blog-routes.constants";
import { SEARCH_QUERY_MAX_LENGTH } from "@/src/lib/constants/public-post.constants";
import {
  getSearchHref,
  isSearchableQuery,
} from "@/src/lib/utils/search.utils";

const SEARCH_LABEL = "جستجو در مقاله‌ها";
const SUBMIT_LABEL = "جستجو";
const ARCHIVE_PLACEHOLDER = "جستجو در عنوان، برچسب و دسته‌بندی…";
const PAGE_PLACEHOLDER = "دنبال چه می‌گردی؟";

type BlogSearchBoxVariant = "default" | "page" | "hero";

type BlogSearchBoxProps = {
  /** The search of the current address, so the field starts filled. */
  query?: string | null;
  /**
   * `default` is the archive field; `page` is the search page field; `hero` is
   * the home hero field that submits a plain GET form to /search.
   */
  variant?: BlogSearchBoxVariant;
};

/**
 * Shared ruled search field of the home hero, the archive and the search page.
 * It has one underline token pair in the Input primitive (border-strong idle,
 * primary on focus-within) and never a box or focus ring.
 */
export default function BlogSearchBox({
  query = null,
  variant = "default",
}: BlogSearchBoxProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  // The page keys this box by the query, so a new address mounts a fresh field
  // with the new words and no effect has to copy them in.
  const [value, setValue] = useState(query ?? "");

  const isHero = variant === "hero";
  const isPage = variant === "page";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isSearchableQuery(value)) return;

    router.push(getSearchHref(value));
  }

  function handleClear() {
    setValue("");
    inputRef.current?.focus();
  }

  return (
    <form
      role="search"
      action={isHero ? SEARCH_PATH : undefined}
      method={isHero ? "get" : undefined}
      onSubmit={isHero ? undefined : handleSubmit}
      className={
        isHero
          ? "w-full max-w-md pt-2 md:pt-4"
          : isPage
            ? "w-full"
            : "w-full md:max-w-lg"
      }
    >
      <Input
        ref={inputRef}
        type="search"
        variant="underline"
        label={SEARCH_LABEL}
        hideLabel
        name="q"
        className="search-clearable"
        placeholder={isPage || isHero ? PAGE_PLACEHOLDER : ARCHIVE_PLACEHOLDER}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        maxLength={SEARCH_QUERY_MAX_LENGTH}
        autoComplete="off"
        enterKeyHint="search"
        startAction={
          isHero ? (
            <Button
              type="submit"
              variant="ghost"
              size="icon"
              aria-label={SUBMIT_LABEL}
              className="shrink-0 text-subtle-foreground hover:bg-transparent hover:text-primary"
            >
              <SearchIcon />
            </Button>
          ) : undefined
        }
        startAdornment={
          isHero ? undefined : <SearchIcon className="size-5" />
        }
        endAdornment={
          value === "" ? undefined : <SearchClearButton onClick={handleClear} />
        }
      />
    </form>
  );
}
