"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";

import ChevronIcon from "@/src/components/icons/chevron-icon";
import SiteNavLink from "@/src/components/site/site-nav-link";
import { usePopoverPosition } from "@/src/components/ui/use-popover-position";
import {
  CATEGORIES_PATH,
  getCategoryPath,
} from "@/src/lib/constants/blog-routes.constants";
import type {
  SiteNavCategory,
  SiteNavItem,
} from "@/src/lib/constants/site-nav.constants";
import { getActiveCategorySlug } from "@/src/lib/utils/site-nav.utils";
import { cn } from "@/src/lib/utils/ui.utils";

const PANEL_ID = "site-categories-panel";
const OPEN_LABEL = "باز کردن فهرست دسته‌بندی‌ها";
const CLOSE_LABEL = "بستن فهرست دسته‌بندی‌ها";
const ALL_CATEGORIES_LABEL = "همه‌ی دسته‌ها";

// Long enough to cross the gap between the trigger and the panel with a mouse.
const HOVER_CLOSE_DELAY_MS = 150;

const CATEGORY_LINK_CLASS =
  "focus-ring motion-fast flex min-h-control-touch w-full items-center rounded-control px-3 text-body-sm lg:min-h-control-sm";
const CATEGORY_LINK_ACTIVE = "bg-primary-soft text-primary-soft-foreground";
const CATEGORY_LINK_IDLE =
  "text-muted-foreground hover:bg-surface-muted hover:text-foreground";

type SiteCategoriesMenuProps = {
  item: SiteNavItem;
  categories: readonly SiteNavCategory[];
  /** null during prerendering, when the route is not known yet. */
  pathname: string | null;
  search: string;
};

export default function SiteCategoriesMenu({
  item,
  categories,
  pathname,
  search,
}: SiteCategoriesMenuProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // A hover open is not a click open, so the first click pins it open instead
  // of closing what the mouse just showed.
  const openedByHover = useRef(false);

  const [openKey, setOpenKey] = useState<string | null>(null);

  // The route string is part of the state, so a link click, a filter change or
  // the back button closes the panel without an effect that watches the router.
  const routeKey = pathname === null ? null : `${pathname}?${search}`;
  const isOpen = routeKey !== null && openKey === routeKey;
  const activeSlug =
    pathname === null ? null : getActiveCategorySlug(pathname, search);

  usePopoverPosition({
    open: isOpen,
    triggerRef: wrapperRef,
    panelRef,
    gap: 8,
    strategy: "absolute",
  });

  function clearCloseTimer() {
    if (closeTimer.current === null) return;
    clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }

  function close() {
    clearCloseTimer();
    openedByHover.current = false;
    setOpenKey(null);
  }

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      openedByHover.current = false;
      setOpenKey(null);
      // Escape must not drop the focus into the page under the closed panel.
      buttonRef.current?.focus();
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (wrapperRef.current?.contains(target) === true) return;
      openedByHover.current = false;
      setOpenKey(null);
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen]);

  // A pending hover close outlives the component otherwise.
  useEffect(() => {
    return () => {
      if (closeTimer.current !== null) clearTimeout(closeTimer.current);
    };
  }, []);

  function handlePointerEnter(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;

    clearCloseTimer();
    if (isOpen) return;

    openedByHover.current = true;
    setOpenKey(routeKey);
  }

  function handlePointerLeave(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    // A panel the reader clicked stays open until the reader closes it.
    if (!openedByHover.current) return;

    clearCloseTimer();
    closeTimer.current = setTimeout(() => {
      closeTimer.current = null;
      openedByHover.current = false;
      setOpenKey(null);
    }, HOVER_CLOSE_DELAY_MS);
  }

  function handleToggle() {
    clearCloseTimer();

    if (isOpen && openedByHover.current) {
      // Keep the panel the mouse opened and hand it over to the click.
      openedByHover.current = false;
      return;
    }

    openedByHover.current = false;
    setOpenKey(isOpen ? null : routeKey);
  }

  function handleBlur(event: ReactFocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget;
    if (next instanceof Node && wrapperRef.current?.contains(next) === true) {
      return;
    }

    close();
  }

  return (
    <div
      ref={wrapperRef}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onBlur={handleBlur}
      className="relative flex items-center"
    >
      <SiteNavLink item={item} pathname={pathname} />

      {/* A plain icon trigger: no border, background or button box, but a real
          button with a focus ring and a full touch target. */}
      <button
        ref={buttonRef}
        type="button"
        aria-label={isOpen ? CLOSE_LABEL : OPEN_LABEL}
        aria-expanded={isOpen}
        aria-controls={PANEL_ID}
        onClick={handleToggle}
        className="focus-ring motion-fast grid size-control-touch shrink-0 place-items-center rounded-control text-muted-foreground hover:text-foreground lg:size-control-sm"
      >
        <ChevronIcon direction={isOpen ? "up" : "down"} className="size-icon-sm" />
      </button>

      <div
        ref={panelRef}
        id={PANEL_ID}
        className={cn(
          "absolute w-64 rounded-card border border-border bg-surface p-2 shadow-card-hover motion-base",
          isOpen
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-2 opacity-0",
        )}
      >
        <ul className="flex flex-col gap-0.5">
          {categories.map((category) => {
            const isActive = category.slug === activeSlug;

            return (
              <li key={category.slug} className="min-w-0">
                <Link
                  href={getCategoryPath(category.slug)}
                  aria-current={isActive ? "page" : undefined}
                  onClick={close}
                  className={cn(
                    CATEGORY_LINK_CLASS,
                    isActive ? CATEGORY_LINK_ACTIVE : CATEGORY_LINK_IDLE,
                  )}
                >
                  <span className="min-w-0 truncate">{category.name}</span>
                </Link>
              </li>
            );
          })}

          <li className="mt-1 border-t border-border pt-1">
            <Link
              href={CATEGORIES_PATH}
              onClick={close}
              className={cn(CATEGORY_LINK_CLASS, CATEGORY_LINK_IDLE)}
            >
              <span className="truncate">{ALL_CATEGORIES_LABEL}</span>
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
