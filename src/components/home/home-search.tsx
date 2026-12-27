"use client";

import { useRef, useState } from "react";

import { Button } from "@/src/components/common/Button";
import Input from "@/src/components/common/input";
import SearchIcon from "@/src/components/icons/search-icon";
import SearchClearButton from "@/src/components/ui/search-clear-button";
import { SEARCH_PATH } from "@/src/lib/constants/blog-routes.constants";
import { SEARCH_QUERY_MAX_LENGTH } from "@/src/lib/constants/public-post.constants";

const SEARCH_LABEL = "جستجو در مقاله‌ها";
const SUBMIT_LABEL = "جستجو";

/**
 * Hero search: a plain GET form to the search page, so it lands on
 * /search?q=… .
 *
 * It is a ruled underline, not a box: a magnifier submit button, the field and
 * one primary line. The field draws no focus ring on purpose; the blinking
 * caret is the focus indicator. The magnifier keeps its own keyboard ring.
 */
export default function HomeSearch() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");

  function handleClear() {
    setValue("");
    inputRef.current?.focus();
  }

  return (
    <form
      role="search"
      action={SEARCH_PATH}
      method="get"
      className="w-full max-w-md pt-2 md:pt-4"
    >
      <Input
        ref={inputRef}
        type="search"
        variant="underline"
        label={SEARCH_LABEL}
        hideLabel
        name="q"
        placeholder="دنبال چه می‌گردی؟"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        maxLength={SEARCH_QUERY_MAX_LENGTH}
        autoComplete="off"
        enterKeyHint="search"
        startAction={
          <Button
            type="submit"
            variant="ghost"
            size="icon"
            aria-label={SUBMIT_LABEL}
            className="shrink-0 text-subtle-foreground hover:bg-transparent hover:text-primary"
          >
            <SearchIcon />
          </Button>
        }
        endAdornment={
          value === "" ? undefined : <SearchClearButton onClick={handleClear} />
        }
      />
    </form>
  );
}
