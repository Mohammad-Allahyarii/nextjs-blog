"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type RefObject } from "react";

import CloseIcon from "@/src/components/icons/close-icon";
import MenuIcon from "@/src/components/icons/menu-icon";
import SiteMobileCategories from "@/src/components/site/site-mobile-categories";
import SiteNavLink from "@/src/components/site/site-nav-link";
import {
  SITE_NAV_ITEMS,
  type SiteNavCategory,
} from "@/src/lib/constants/site-nav.constants";
import { cn } from "@/src/lib/utils/ui.utils";

const PANEL_ID = "site-mobile-nav";
const OPEN_LABEL = "باز کردن منو";
const CLOSE_LABEL = "بستن منو";

// Same box as the theme toggle, so the two buttons line up on a phone.
const BUTTON_CLASS =
  "focus-ring motion-fast grid size-11 shrink-0 place-items-center rounded-control text-muted-foreground hover:bg-surface-muted hover:text-foreground md:hidden";

// The panel is placed against the header, so it spans the whole width below it.
const PANEL_CLASS =
  "absolute inset-x-0 top-full border-b border-border bg-surface transition-all duration-250 ease-out md:hidden";

const PANEL_NAV_CLASS =
  "mx-auto flex w-full max-w-canvas flex-col gap-1 px-gutter py-3";

type MenuButtonProps = {
  isOpen: boolean;
  onClick?: () => void;
  buttonRef?: RefObject<HTMLButtonElement | null>;
};

function MenuButton({ isOpen, onClick, buttonRef }: MenuButtonProps) {
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-expanded={isOpen}
      aria-controls={PANEL_ID}
      aria-label={isOpen ? CLOSE_LABEL : OPEN_LABEL}
      onClick={onClick}
      className={BUTTON_CLASS}
    >
      {isOpen ? (
        <CloseIcon className="size-5" />
      ) : (
        <MenuIcon className="size-5" />
      )}
    </button>
  );
}

type MenuPanelProps = {
  categories: readonly SiteNavCategory[];
  pathname: string | null;
  search: string;
  session: number;
  isOpen: boolean;
  onNavigate?: () => void;
  panelRef?: RefObject<HTMLDivElement | null>;
};

/**
 * A closed panel stays in the page but hidden, so its links leave the tab order
 * without a mount change that would cut the CSS transition short.
 */
function MenuPanel({
  categories,
  pathname,
  search,
  session,
  isOpen,
  onNavigate,
  panelRef,
}: MenuPanelProps) {
  return (
    <div
      ref={panelRef}
      id={PANEL_ID}
      className={cn(
        PANEL_CLASS,
        isOpen
          ? "visible translate-y-0 opacity-100"
          : "invisible -translate-y-2 opacity-0",
      )}
    >
      <nav aria-label="ناوبری موبایل" className={PANEL_NAV_CLASS}>
        {SITE_NAV_ITEMS.map((item) =>
          item.menu === "categories" && categories.length > 0 ? (
            // A new session remounts the list, so every open starts collapsed.
            <SiteMobileCategories
              key={`${item.href}-${session}`}
              item={item}
              categories={categories}
              pathname={pathname}
              search={search}
              onNavigate={onNavigate}
            />
          ) : (
            <SiteNavLink
              key={item.href}
              item={item}
              pathname={pathname}
              block
              onNavigate={onNavigate}
            />
          ),
        )}
      </nav>
    </div>
  );
}

type SiteMobileNavProps = {
  categories: readonly SiteNavCategory[];
};

export default function SiteMobileNav({ categories }: SiteMobileNavProps) {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // The menu remembers the page it was opened on, so a route change (a link, the
  // back button) closes it without an effect of its own.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [session, setSession] = useState(0);
  const isOpen = openPath === pathname;

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpenPath(null);
      // Escape must not drop the focus into the page under the closed panel.
      buttonRef.current?.focus();
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      // A press inside the panel or on the toggle has its own click handler.
      if (panelRef.current?.contains(target) === true) return;
      if (buttonRef.current?.contains(target) === true) return;
      setOpenPath(null);
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen]);

  function handleToggle() {
    if (isOpen) {
      setOpenPath(null);
      return;
    }

    setSession(session + 1);
    setOpenPath(pathname);
  }

  return (
    <>
      <MenuButton isOpen={isOpen} buttonRef={buttonRef} onClick={handleToggle} />
      <MenuPanel
        categories={categories}
        panelRef={panelRef}
        pathname={pathname}
        search={search}
        session={session}
        isOpen={isOpen}
        onNavigate={() => setOpenPath(null)}
      />
    </>
  );
}

/**
 * The prerendered stand-in: a closed menu with the same links and no active
 * state, so nothing moves when the real menu streams in.
 */
export function SiteMobileNavFallback({ categories }: SiteMobileNavProps) {
  return (
    <>
      <MenuButton isOpen={false} />
      <MenuPanel
        categories={categories}
        pathname={null}
        search=""
        session={0}
        isOpen={false}
      />
    </>
  );
}
