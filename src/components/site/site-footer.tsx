import Link from "next/link";

import {
  BLOG_PATH,
  CATEGORIES_PATH,
} from "@/src/lib/constants/blog-routes.constants";
import { BLOG_NAME } from "@/src/lib/constants/initial.constants";

const FOOTER_LINK_CLASS =
  "focus-ring motion-fast inline-flex min-h-control-touch items-center rounded-control text-label-md text-muted-foreground hover:text-primary lg:min-h-control-sm";

const BRAND_LINK_CLASS =
  "focus-ring motion-fast inline-flex min-h-control-touch items-center gap-2 self-start rounded-control text-title-lg text-foreground hover:text-primary lg:min-h-control-sm";

// Only real public routes are listed here; the design columns without a route
// (about, writer's guide, privacy, newsletter, contact, RSS) are left out.
const FOOTER_LINKS = [
  { label: "خانه", href: "/" },
  { label: "مقالات", href: BLOG_PATH },
  { label: "دسته‌بندی‌ها", href: CATEGORIES_PATH },
] as const;

export default function SiteFooter() {
  // Below md the floating bottom bar covers the end of the page, so the footer
  // keeps room for it: bar height plus the bar's 20px bottom inset.
  return (
    <footer className="border-t border-border bg-surface-notebook pb-[calc(var(--bottom-bar-height)+20px+env(safe-area-inset-bottom))] md:pb-0">
      <div className="mx-auto flex w-full max-w-canvas flex-col gap-8 px-gutter py-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <Link href="/" className={BRAND_LINK_CLASS}>
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-chip bg-primary"
            />
            <span>{BLOG_NAME}</span>
          </Link>

          <nav
            aria-label="پیوندهای پانوشت"
            className="flex flex-wrap items-center gap-6"
          >
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={FOOTER_LINK_CLASS}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* No year on purpose: a build-time date would go stale. */}
        <p className="border-t border-border pt-6 text-body-sm text-subtle-foreground">
          © {BLOG_NAME}. تمامی حقوق محفوظ است.
        </p>
      </div>
    </footer>
  );
}
