"use client";

import { usePathname, useSearchParams } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type RefObject,
} from "react";

import CloseIcon from "@/src/components/icons/close-icon";
import MenuIcon from "@/src/components/icons/menu-icon";
import SiteMobileCategories from "@/src/components/site/site-mobile-categories";
import SiteNavLink from "@/src/components/site/site-nav-link";
import {
  SITE_NAV_ITEMS,
  type SiteNavCategory,
} from "@/src/lib/constants/site-nav.constants";
import { cn } from "@/src/lib/utils/ui.utils";
import { BLOG_NAME } from "@/src/lib/constants/initial.constants";
import { ButtonLink } from "@/src/components/common/Button";
import Link from "next/link";

const DRAWER_ID = "site-mobile-nav";
const OPEN_LABEL = "باز کردن منو";
const CLOSE_LABEL = "بستن منو";

// The panel slides for this long, and the dialog may only be closed after that,
// or the browser drops the rest of the animation. Keep it equal to duration-300.
const CLOSE_MS = 300;

// Same box as the theme toggle, so the two buttons line up on a phone. The end
// margin is the gap to the blog name that follows it in the row.
const BUTTON_CLASS =
  "focus-ring motion-fast me-2 grid size-11 shrink-0 place-items-center rounded-control text-muted-foreground hover:bg-surface-muted hover:text-foreground md:hidden";

// A drawer is not the small centred box a dialog defaults to: the margin, the
// padding and the size cap of the browser style are all reset, and the border
// moves to the content so the panel keeps a single edge. The page is right to
// left, so the inline start is the right edge of the screen.
const DRAWER_CLASS = cn(
  "fixed top-0 bottom-auto start-0 end-auto m-0 h-dvh w-72 max-w-full border-0 bg-surface p-0 text-foreground",
  "translate-x-full backdrop:opacity-0",
  "data-[state=open]:translate-x-0 data-[state=open]:backdrop:opacity-100",
  "transition-transform duration-300 ease-out",
  "backdrop:bg-background/70 backdrop:backdrop-blur-sm backdrop:transition-opacity backdrop:duration-300 backdrop:ease-out",
);

// The edge that faces the page carries the border; the other one is the screen
// edge, where a border would only be clipped.
const DRAWER_CONTENT_CLASS =
  "flex h-full flex-col overflow-y-auto border-e border-border";

const CLOSE_BUTTON_CLASS =
  "focus-ring motion-fast grid size-11 place-items-center rounded-control text-muted-foreground hover:bg-surface-muted hover:text-foreground";

const DRAWER_NAV_CLASS = "flex flex-col gap-1 px-2 pb-4";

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
      aria-controls={DRAWER_ID}
      aria-label={isOpen ? CLOSE_LABEL : OPEN_LABEL}
      onClick={onClick}
      className={BUTTON_CLASS}
    >
      <MenuIcon className="size-5" />
    </button>
  );
}

type SiteMobileNavProps = {
  categories: readonly SiteNavCategory[];
};

export default function SiteMobileNav({ categories }: SiteMobileNavProps) {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // The drawer belongs to the page it was opened on, so a route or query change
  // (a link, the back button) closes it without an effect on the router.
  const routeKey = `${pathname}?${search}`;
  const [openRoute, setOpenRoute] = useState<string | null>(null);
  const [session, setSession] = useState(0);
  const isOpen = openRoute === routeKey;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) return;

    if (isOpen) {
      if (!dialog.open) {
        // The panel starts off screen, is shown, and only then moves in. The
        // layout read between the two steps is what gives the browser a start
        // value; without it the slide is skipped.
        dialog.dataset.state = "closed";
        dialog.showModal();
        void dialog.offsetWidth;
      }
      // Also reached when the reader reopens during the slide out, which pulls
      // the panel back in instead of leaving it off screen.
      dialog.dataset.state = "open";
      return;
    }

    if (!dialog.open) return;

    dialog.dataset.state = "closed";
    const timer = setTimeout(() => {
      dialog.close();
      // Safari does not focus a button on click, so the dialog can hand focus
      // back to the body; put it on the toggle the reader opened it with.
      buttonRef.current?.focus();
    }, CLOSE_MS);

    return () => clearTimeout(timer);
  }, [isOpen]);

  // A modal dialog holds the pointer and the keyboard, but not the wheel, so the
  // page behind it needs its scroll locked, and always given back.
  useEffect(() => {
    if (!isOpen) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  // The toggle is hidden from md up, so the drawer must not stay open there.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");

    function handleChange(event: MediaQueryListEvent) {
      if (!event.matches) return;
      const dialog = dialogRef.current;
      if (dialog?.open === true) dialog.close();
      setOpenRoute(null);
    }

    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  function close() {
    setOpenRoute(null);
  }

  function handleToggle() {
    if (isOpen) {
      close();
      return;
    }

    // A new session remounts the category list, so every open starts collapsed.
    setSession(session + 1);
    setOpenRoute(routeKey);
  }

  function handleBackdropClick(event: ReactMouseEvent<HTMLDialogElement>) {
    // Only a press on the backdrop itself reaches the dialog, never a press on
    // the panel inside it.
    if (event.target !== dialogRef.current) return;
    close();
  }

  return (
    <>
      <MenuButton isOpen={isOpen} buttonRef={buttonRef} onClick={handleToggle} />

      <dialog
        ref={dialogRef}
        id={DRAWER_ID}
        aria-label="منوی سایت"
        onClick={handleBackdropClick}
        onCancel={(event) => {
          // Escape closes a dialog at once; run the slide out instead.
          event.preventDefault();
          close();
        }}
        className={DRAWER_CLASS}
      >
        <div className={DRAWER_CONTENT_CLASS}>
          <div className="flex items-center justify-between p-2">
            <Link href={'/'}>
              {BLOG_NAME}
            </Link>
            <button
              type="button"
              aria-label={CLOSE_LABEL}
              onClick={close}
              className={CLOSE_BUTTON_CLASS}
            >
              <CloseIcon className="size-5" />
            </button>
          </div>

          <nav aria-label="ناوبری موبایل" className={DRAWER_NAV_CLASS}>
            {SITE_NAV_ITEMS.map((item) =>
              item.menu === "categories" && categories.length > 0 ? (
                <SiteMobileCategories
                  key={`${item.href}-${session}`}
                  item={item}
                  categories={categories}
                  pathname={pathname}
                  search={search}
                  onNavigate={close}
                />
              ) : (
                <SiteNavLink
                  key={item.href}
                  item={item}
                  pathname={pathname}
                  block
                  onNavigate={close}
                />
              ),
            )}
          </nav>
        </div>
      </dialog>
    </>
  );
}

/**
 * The prerendered stand-in: the closed toggle, so nothing moves when the real
 * menu streams in.
 */
export function SiteMobileNavFallback() {
  return <MenuButton isOpen={false} />;
}
