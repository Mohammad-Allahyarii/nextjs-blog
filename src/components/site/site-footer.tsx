import Link from "next/link";

import { BLOG_NAME } from "@/src/lib/constants/initial.constants";

const FOOTER_LINK_CLASS =
  "focus-ring motion-fast rounded-control text-body-sm text-muted-foreground hover:text-foreground";

export default function SiteFooter() {
  // Below md the floating bottom bar covers the end of the page, so the footer
  // keeps room for it.
  return (
    <footer className="border-t border-border bg-surface pb-[calc(100px+env(safe-area-inset-bottom))] md:pb-0">
      <div className="mx-auto flex w-full max-w-canvas flex-col items-center justify-between gap-6 px-gutter py-16 md:flex-row">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-10">
          <span className="text-headline-sm text-foreground">{BLOG_NAME}</span>

          <nav
            aria-label="پیوندهای پانوشت"
            className="flex flex-wrap items-center justify-center gap-6"
          >
            {/* TODO(logic): the about page does not exist yet. */}
            <Link href="#" className={FOOTER_LINK_CLASS}>
              درباره ما
            </Link>
            {/* TODO(logic): the writers guide does not exist yet. */}
            <Link href="#" className={FOOTER_LINK_CLASS}>
              راهنمای نویسندگان
            </Link>
            {/* TODO(logic): the privacy policy page does not exist yet. */}
            <Link href="#" className={FOOTER_LINK_CLASS}>
              حریم خصوصی
            </Link>
          </nav>
        </div>

        {/* No year on purpose: a build-time date would go stale. */}
        <p className="text-body-sm text-muted-foreground">
          © {BLOG_NAME}. تمامی حقوق محفوظ است.
        </p>
      </div>
    </footer>
  );
}
