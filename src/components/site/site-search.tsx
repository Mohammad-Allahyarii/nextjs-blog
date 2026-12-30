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

// Matches Tailwind's md breakpoint, where the desktop header trigger takes over.
const DESKTOP_MEDIA_QUERY = "(min-width: 48rem)";

type TriggerSource = "mobile" | "desktop";

type SearchTriggerProps = {
  onClick?: (source: TriggerSource) => void;
  buttonRef?: React.Ref<HTMLButtonElement>;
  mobileButtonRef?: React.Ref<HTMLButtonElement>;
  /** True while the dialog is open. */
  expanded?: boolean;
};

/**
 * The header search entry. It renders the same way in the prerendered fallback.
 * Below md and from md up it opens the same search dialog, so each viewport
 * width shows exactly one search button.
 */
export function SearchTrigger({
  onClick,
  buttonRef,
  mobileButtonRef,
  expanded = false,
}: SearchTriggerProps) {
  return (
    <>
      <IconButton
        ref={mobileButtonRef}
        label={TRIGGER_LABEL}
        variant="outline"
        size="icon"
        aria-haspopup="dialog"
        aria-expanded={expanded}
        onClick={() => onClick?.("mobile")}
        className="shrink-0 md:hidden"
      >
        <SearchIcon />
      </IconButton>
      <IconButton
        ref={buttonRef}
        label={TRIGGER_LABEL}
        variant="outline"
        size="icon"
        aria-haspopup="dialog"
        aria-expanded={expanded}
        onClick={() => onClick?.("desktop")}
        className="hidden shrink-0 md:grid"
      >
        <SearchIcon />
      </IconButton>
    </>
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
  const mobileButtonRef = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<TriggerSource>("desktop");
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
      lastTrigger.current = window.matchMedia(DESKTOP_MEDIA_QUERY).matches
        ? "desktop"
        : "mobile";
      setOpenRoute(routeKey);
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [routeKey]);

  // Closing hands the keyboard back to the trigger that opened the dialog.
  useEffect(() => {
    if (wasOpen.current && !isOpen) {
      const target =
        lastTrigger.current === "mobile"
          ? mobileButtonRef.current
          : buttonRef.current;
      target?.focus();
    }
    wasOpen.current = isOpen;
  }, [isOpen]);

  function handleTriggerClick(source: TriggerSource) {
    lastTrigger.current = source;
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
        mobileButtonRef={mobileButtonRef}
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
