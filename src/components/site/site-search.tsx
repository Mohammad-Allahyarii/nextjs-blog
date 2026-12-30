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
  subscribeSiteSearchOpen,
} from "@/src/lib/utils/search.utils";

const TRIGGER_LABEL = "جستجو در مقاله‌ها";

// Matches Tailwind's md breakpoint, where the header trigger is on screen.
const DESKTOP_MEDIA_QUERY = "(min-width: 48rem)";

type SearchTriggerProps = {
  onClick?: () => void;
  buttonRef?: React.Ref<HTMLButtonElement>;
  /** True while the dialog is open. */
  expanded?: boolean;
};

/**
 * The header search entry. It renders the same way in the prerendered fallback.
 * Below md the bottom bar owns search, so the header trigger shows from md up.
 */
export function SearchTrigger({
  onClick,
  buttonRef,
  expanded = false,
}: SearchTriggerProps) {
  return (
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
  // Only the header trigger gets focus back on close. The bottom bar trigger
  // and the keyboard shortcut below md have no header trigger to return to.
  const returnFocusToHeader = useRef(false);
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
      returnFocusToHeader.current = window.matchMedia(
        DESKTOP_MEDIA_QUERY,
      ).matches;
      setOpenRoute(routeKey);
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [routeKey]);

  // The bottom bar search button opens the same dialog through this event.
  useEffect(() => {
    return subscribeSiteSearchOpen(() => {
      returnFocusToHeader.current = false;
      setOpenRoute(routeKey);
    });
  }, [routeKey]);

  // Closing hands the keyboard back to the header trigger when it opened it.
  useEffect(() => {
    if (wasOpen.current && !isOpen && returnFocusToHeader.current) {
      buttonRef.current?.focus();
    }
    wasOpen.current = isOpen;
  }, [isOpen]);

  function handleTriggerClick() {
    returnFocusToHeader.current = true;
    setOpenRoute(routeKey);
  }

  function handleNavigate(query: string) {
    setOpenRoute(null);
    router.push(getSearchHref(query));
  }

  return (
    <>
      <SearchTrigger
        buttonRef={buttonRef}
        expanded={isOpen}
        onClick={handleTriggerClick}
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
