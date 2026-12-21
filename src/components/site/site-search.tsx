"use client";

import { useRouter } from "@bprogress/next/app";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import SearchIcon from "@/src/components/icons/search-icon";
import SearchDialog from "@/src/components/site/search-dialog";
import type {
  SearchCategorySuggestion,
  SearchTagSuggestion,
} from "@/src/lib/types/search.types";
import {
  getBlogSearchHref,
  isSearchShortcut,
  subscribeSiteSearchOpen,
} from "@/src/lib/utils/search.utils";

const TRIGGER_LABEL = "جستجو در مقاله‌ها";

// The button look only starts at md. Below md the bottom nav carries the search
// action, so the header trigger stays hidden.
const TRIGGER_CLASS =
  "focus-ring motion-fast hidden size-10 shrink-0 place-items-center rounded-control border border-border bg-surface text-muted-foreground hover:border-primary hover:text-primary md:grid";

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
    <button
      ref={buttonRef}
      type="button"
      aria-label={TRIGGER_LABEL}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      onClick={onClick}
      className={TRIGGER_CLASS}
    >
      <SearchIcon className="size-5 shrink-0" />
    </button>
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

  // The mobile bottom nav asks for the same dialog through a window event.
  useEffect(
    () => subscribeSiteSearchOpen(() => setOpenRoute(routeKey)),
    [routeKey],
  );

  // Closing hands the keyboard back to the button that opened the dialog.
  useEffect(() => {
    if (wasOpen.current && !isOpen) buttonRef.current?.focus();
    wasOpen.current = isOpen;
  }, [isOpen]);

  function handleNavigate(query: string) {
    setOpenRoute(null);
    router.push(getBlogSearchHref(query));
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
