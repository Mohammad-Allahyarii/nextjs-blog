import type { ReactNode } from "react";
import Link from "next/link";

import { buttonVariants, Button, ButtonLink } from "@/src/components/common/Button";
import StatusArt, { type StatusArtKind } from "@/src/components/common/status-art";
import HouseIcon from "@/src/components/icons/house-icon";
import RefreshIcon from "@/src/components/icons/refresh-icon";
import SearchIcon from "@/src/components/icons/search-icon";
import { BLOG_PATH, SEARCH_PATH } from "@/src/lib/constants/blog-routes.constants";
import { BLOG_NAME } from "@/src/lib/constants/initial.constants";
import { cn } from "@/src/lib/utils/ui.utils";

export type StatusAction = {
  href: string;
  label: string;
  icon?: ReactNode;
  variant?: "primary" | "outline";
};

export type StatusPageProps = {
  code: string;
  title: string;
  description: string;
  art?: StatusArtKind;
  /** Renders the retry action. Only client error boundaries pass this. */
  retry?: () => void;
  /** Renders the notebook-line search form on 404. */
  search?: boolean;
  actions?: StatusAction[];
  /** Drop the page shell when the boundary already lives inside a layout main. */
  embedded?: boolean;
  /** Use plain anchors so global-error works without the app router. */
  plainLinks?: boolean;
};

const HEADER_LINKS = [
  { label: "خانه", href: "/" },
  { label: "مقالات", href: BLOG_PATH },
  { label: "جستجو", href: SEARCH_PATH },
] as const;

const FOOTER_LINKS = [
  { label: "خانه", href: "/" },
  { label: "مقالات", href: BLOG_PATH },
  { label: "دسته‌بندی‌ها", href: "/categories" },
] as const;

const NAV_LINK_CLASS =
  "focus-ring motion-fast rounded-control text-label-lg text-muted-foreground hover:text-foreground";

const ACTION_LINK_CLASS = "w-full sm:w-auto";

function StatusSearchForm() {
  return (
    <form
      role="search"
      action={SEARCH_PATH}
      method="get"
      className="w-full max-w-md pt-1"
    >
      <label htmlFor="status-search" className="sr-only">
        جستجو در {BLOG_NAME}
      </label>
      <div className="focus-within:border-primary motion-fast flex items-center gap-3 border-b-2 border-border pb-2">
        <SearchIcon className="size-5 shrink-0 text-subtle-foreground" />
        <input
          id="status-search"
          name="q"
          type="search"
          placeholder="جستجو در نوشته‌ها..."
          className="outline-0 min-h-11 w-full rounded-control border-0 bg-transparent p-0 text-body-md text-foreground placeholder:text-subtle-foreground"
        />
        <button
          type="submit"
          className="focus-ring motion-fast inline-flex min-h-9 shrink-0 items-center justify-center rounded-control bg-surface-muted px-3 text-label-sm text-foreground hover:bg-primary-soft hover:text-primary-soft-foreground"
        >
          جستجو
        </button>
      </div>
    </form>
  );
}

function StatusLink({
  href,
  className,
  plainLinks,
  children,
}: {
  href: string;
  className: string;
  plainLinks?: boolean;
  children: ReactNode;
}) {
  if (plainLinks) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

/** Standalone shell for error pages that do not live inside the site layout. */
export function StatusLayout({
  children,
  plainLinks = false,
}: {
  children: ReactNode;
  plainLinks?: boolean;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="border-b border-border bg-surface-notebook">
        <div className="mx-auto flex w-full max-w-canvas items-center justify-between gap-4 px-gutter py-2">
          <StatusLink
            href="/"
            plainLinks={plainLinks}
            className="focus-ring motion-fast inline-flex min-h-11 items-center gap-2 rounded-control text-title-lg text-foreground hover:text-primary"
          >
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-chip bg-primary"
            />
            <span>{BLOG_NAME}</span>
          </StatusLink>
          <nav aria-label="ناوبری اصلی" className="flex items-center gap-4">
            {HEADER_LINKS.map((link) => (
              <StatusLink
                key={link.href}
                href={link.href}
                plainLinks={plainLinks}
                className={NAV_LINK_CLASS}
              >
                {link.label}
              </StatusLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-gutter py-section">
        {children}
      </main>

      <footer className="border-t border-border bg-surface-notebook">
        <div className="mx-auto flex w-full max-w-canvas flex-col gap-4 px-gutter py-6 md:flex-row md:items-center md:justify-between">
          <p className="text-body-sm text-subtle-foreground">
            © {BLOG_NAME}. تمامی حقوق محفوظ است.
          </p>
          <nav aria-label="پیوندهای پانوشت" className="flex flex-wrap items-center gap-4">
            {FOOTER_LINKS.map((link) => (
              <StatusLink
                key={link.href}
                href={link.href}
                plainLinks={plainLinks}
                className="focus-ring motion-fast rounded-control text-label-md text-muted-foreground hover:text-primary"
              >
                {link.label}
              </StatusLink>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}

export default function StatusPage({
  code,
  title,
  description,
  art,
  retry,
  search = false,
  actions = [],
  embedded = false,
  plainLinks = false,
}: StatusPageProps) {
  const hasActions = Boolean(retry) || actions.length > 0;

  const card = (
    <section
      aria-labelledby="status-page-title"
      className="flex w-full max-w-2xl flex-col items-center gap-5 rounded-card border border-border bg-surface p-card text-center shadow-card md:gap-8 md:p-section"
    >
      {art ? <StatusArt kind={art} /> : null}

      <span className="rounded-chip bg-primary-soft px-3 py-1 text-label-md tabular-nums text-primary-soft-foreground">
        {code}
      </span>

      <div className="flex max-w-md flex-col gap-2">
        <h1
          id="status-page-title"
          className="text-headline-md text-foreground md:text-headline-lg"
        >
          {title}
        </h1>
        <p className="text-body-md text-pretty text-muted-foreground">
          {description}
        </p>
      </div>

      {search ? <StatusSearchForm /> : null}

      {hasActions ? (
        <div className="flex w-full flex-col items-stretch justify-center gap-3 pt-1 sm:w-auto sm:flex-row sm:items-center">
          {retry ? (
            <Button
              type="button"
              size="lg"
              onClick={() => retry()}
              className={ACTION_LINK_CLASS}
            >
              <RefreshIcon className="size-5" />
              تلاش دوباره
            </Button>
          ) : null}

          {actions.map((action) => {
            const variant = action.variant ?? "primary";
            const content = (
              <>
                {action.icon}
                {action.label}
              </>
            );
            const className = cn(buttonVariants({ variant, size: "lg" }), ACTION_LINK_CLASS);

            return plainLinks ? (
              <a key={action.href} href={action.href} className={className}>
                {content}
              </a>
            ) : (
              <ButtonLink
                key={action.href}
                href={action.href}
                variant={variant}
                size="lg"
                className={ACTION_LINK_CLASS}
              >
                {content}
              </ButtonLink>
            );
          })}
        </div>
      ) : null}
    </section>
  );

  if (embedded) {
    return (
      <div className="mx-auto flex min-h-60 w-full max-w-canvas flex-1 items-center justify-center px-gutter py-section-dashboard">
        {card}
      </div>
    );
  }

  return <StatusLayout plainLinks={plainLinks}>{card}</StatusLayout>;
}

/** Primary home action shared by the standalone status pages. */
export const HOME_ACTION: StatusAction = {
  href: "/",
  label: "بازگشت به صفحه اصلی",
  icon: <HouseIcon className="size-5" />,
};

/** Outline home action for pages that already have a primary action. */
export const HOME_OUTLINE_ACTION: StatusAction = {
  href: "/",
  label: "بازگشت به صفحه اصلی",
  variant: "outline",
};
