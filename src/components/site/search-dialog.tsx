"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type KeyboardEvent,
  type Ref,
} from "react";
import { createPortal } from "react-dom";

import BlogTagChip from "@/src/components/blog/blog-tag-chip";
import { Button } from "@/src/components/common/Button";
import Input from "@/src/components/common/input";
import CloseIcon from "@/src/components/icons/close-icon";
import SearchIcon from "@/src/components/icons/search-icon";
import { getCategoryPath } from "@/src/lib/constants/blog-routes.constants";
import { SEARCH_QUERY_MAX_LENGTH } from "@/src/lib/constants/public-post.constants";
import type {
  SearchCategorySuggestion,
  SearchTagSuggestion,
} from "@/src/lib/types/search.types";
import { toPersianDigits } from "@/src/lib/utils/digits.utils";
import { isSearchableQuery } from "@/src/lib/utils/search.utils";

// Every element that takes focus inside the panel. The trap cycles through this
// order, so Tab never reaches the page behind the dialog.
const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

const PANEL_BASE_CLASS =
  "flex h-dvh w-full flex-col bg-surface text-foreground";
const PANEL_DESKTOP_CLASS =
  "md:h-auto md:max-h-sheet-max md:max-w-search-dialog md:rounded-card md:border md:border-border md:shadow-card-hover";

type SearchDialogPanelProps = {
  query: string;
  onQueryChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
  tags: readonly SearchTagSuggestion[];
  categories: readonly SearchCategorySuggestion[];
  inputRef?: Ref<HTMLInputElement>;
};

/**
 * The content of the search dialog, without the portal and the animation. It is
 * a controlled component, so the markup of every state can be checked without a
 * browser.
 */
export function SearchDialogPanel({
  query,
  onQueryChange,
  onSubmit,
  onClose,
  tags,
  categories,
  inputRef,
}: SearchDialogPanelProps) {
  return (
    <>
      <form
        role="search"
        onSubmit={onSubmit}
        className="flex items-center gap-2 border-b border-border p-3 md:p-4"
      >
        <Input
          ref={inputRef}
          type="search"
          label="عبارت جستجو"
          hideLabel
          placeholder="دنبال چه می‌گردید؟"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          maxLength={SEARCH_QUERY_MAX_LENGTH}
          autoComplete="off"
          enterKeyHint="search"
          startAdornment={<SearchIcon className="size-5" />}
        />
        <Button type="submit" size="sm" disabled={!isSearchableQuery(query)}>
          جستجو
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="بستن"
          onClick={onClose}
        >
          <CloseIcon className="size-5" />
        </Button>
      </form>

      <div className="flex-1 overflow-y-auto p-card">
        {tags.length > 0 ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-label-sm text-subtle-foreground">
              برچسب‌های پیشنهادی
            </h2>
            <ul className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <li key={tag.slug}>
                  <BlogTagChip name={tag.name} slug={tag.slug} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {categories.length > 0 ? (
          <section className="mt-6 flex flex-col gap-3">
            <h2 className="text-label-sm text-subtle-foreground">
              دسته‌بندی‌ها
            </h2>
            <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={getCategoryPath(category.slug)}
                    className="focus-ring motion-fast flex items-center gap-3 rounded-control border border-border p-2.5 hover:border-border-strong hover:bg-surface-muted"
                  >
                    <span
                      aria-hidden="true"
                      className="grid size-8 shrink-0 place-items-center rounded-control bg-primary-soft text-body-sm font-medium text-primary-soft-foreground"
                    >
                      {category.name.slice(0, 1)}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-body-sm text-foreground">
                      {category.name}
                    </span>
                    <span className="shrink-0 text-label-sm text-subtle-foreground">
                      {toPersianDigits(String(category.publishedPostCount))} مقاله
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      <div className="hidden items-center gap-4 border-t border-border px-4 py-2 text-label-sm text-subtle-foreground md:flex">
        <span>Enter برای جستجو</span>
        <span>Esc برای بستن</span>
      </div>
    </>
  );
}

// Server and the first client render both read false, so the markup matches
// after hydration. The portal opens right after that.
const subscribeToHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getServerSnapshot = () => false;

type SearchDialogBodyProps = {
  onClose: () => void;
  onNavigate: (query: string) => void;
  tags: readonly SearchTagSuggestion[];
  categories: readonly SearchCategorySuggestion[];
};

// The body mounts on every open, so an empty field and the keyboard are its
// starting state and no effect has to reset them.
function SearchDialogBody({
  onClose,
  onNavigate,
  tags,
  categories,
}: SearchDialogBodyProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isSearchableQuery(query)) return;

    onNavigate(query.trim());
  }

  return (
    <SearchDialogPanel
      query={query}
      onQueryChange={setQuery}
      onSubmit={handleSubmit}
      onClose={onClose}
      tags={tags}
      categories={categories}
      inputRef={inputRef}
    />
  );
}

type SearchDialogProps = {
  open: boolean;
  onClose: () => void;
  onNavigate: (query: string) => void;
  tags: readonly SearchTagSuggestion[];
  categories: readonly SearchCategorySuggestion[];
};

/**
 * The search dialog of the site header. It lives in a portal, so the header row
 * never clips it, and it holds the keyboard until it closes.
 */
export default function SearchDialog({
  open,
  onClose,
  onNavigate,
  tags,
  categories,
}: SearchDialogProps) {
  // A portal needs the browser document, which does not exist while the page
  // prerenders.
  const mounted = useSyncExternalStore(
    subscribeToHydration,
    getHydratedSnapshot,
    getServerSnapshot,
  );
  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);

  // A modal surface must stop the page behind it, and always give it back.
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  // Escape closes the dialog from any field, not only from the panel itself.
  useEffect(() => {
    if (!open) return;

    function handleEscape(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onClose();
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open, onClose]);

  // The panel is the only modal surface, so Tab wraps inside it.
  function handleTab(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab") return;

    const nodes = Array.from(
      panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? [],
    );
    const first = nodes.at(0);
    const last = nodes.at(-1);
    if (first === undefined || last === undefined) return;

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
      return;
    }

    if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          key="search-dialog"
          className="fixed inset-0 z-50 flex justify-center bg-foreground/40 md:items-start md:pt-[10vh]"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.15, ease: "easeOut" }}
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="جستجو"
            onKeyDown={handleTab}
            className={`${PANEL_BASE_CLASS} ${PANEL_DESKTOP_CLASS}`}
            initial={
              reduceMotion ? false : { opacity: 0, y: -8, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
          >
            <SearchDialogBody
              onClose={onClose}
              onNavigate={onNavigate}
              tags={tags}
              categories={categories}
            />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
