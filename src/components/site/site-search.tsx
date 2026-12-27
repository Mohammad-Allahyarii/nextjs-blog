"use client";

import { useRouter } from "@bprogress/next/app";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import IconButton from "@/src/components/common/IconButton";
import SearchIcon from "@/src/components/icons/search-icon";
import SearchDialog from "@/src/components/site/search-dialog";
import type {
  SearchCategorySuggestion,
  SearchTagSuggestion,
} from "@/src/lib/types/search.types";
import {
  getSearchHref,
  isSearchShortcut,
} from "@/src/lib/utils/search.utils";

const TRIGGER_LABEL = "جستجو در مقاله‌ها";


type SearchTriggerProps = {
  onClick?: () => void;
  buttonRef?: React.Ref<HTMLButtonElement>;
  /** True while the dialog is open. */
  expanded?: boolean;
};

/** The header button. It renders the same way in the prerendered fallback. */
export function SearchTrigger({
  onClick,
  buttonRef,
  expanded = false,
}: SearchTriggerProps) {
  return (
    // Below md the bottom nav carries the search action, so the trigger stays hidden.
    <IconButton
      ref={buttonRef}
      label={TRIGGER_LABEL}
      variant="outline"
      size="icon"
      aria-haspopup="dialog"
      aria-expanded={expanded}
      onClick={onClick}
      className="hidden shrink-0 md:grid"
    >
      <SearchIcon />
    </IconButton>
  );
}

type SiteSearchProps = {
  tags: readonly SearchTagSuggestion[];
  categories: readonly SearchCategorySuggestion[];
};

export default function SiteSearch({ tags, categories }: SiteSearchProps) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // The dialog belongs to the page it was opened on, so any route or query
  // change closes it without an effect on the router.
  const routeKey = `${pathname}?${search}`;
  const [openRoute, setOpenRoute] = useState<string | null>(null);
  const isOpen = openRoute === routeKey;

  // Ctrl+K and Cmd+K open the dialog from anywhere on the page.
  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (!isSearchShortcut(event)) return;
      event.preventDefault();
      setOpenRoute(routeKey);
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [routeKey]);

  // Closing hands the keyboard back to the button that opened the dialog.
  useEffect(() => {
    if (wasOpen.current && !isOpen) buttonRef.current?.focus();
    wasOpen.current = isOpen;
  }, [isOpen]);

  function handleNavigate(query: string) {
    setOpenRoute(null);
    router.push(getSearchHref(query));
  }

  return (
    <>
      <SearchTrigger
        buttonRef={buttonRef}
        expanded={isOpen}
        onClick={() => setOpenRoute(routeKey)}
      />
      <SearchDialog
        open={isOpen}
        onClose={() => setOpenRoute(null)}
        onNavigate={handleNavigate}
        tags={tags}
        categories={categories}
      />
    </>
  );
}
