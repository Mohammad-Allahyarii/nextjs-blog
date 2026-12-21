import Link from "next/link";

import ChevronIcon from "@/src/components/icons/chevron-icon";
import Chip from "@/src/components/ui/chip";
import {
  BLOG_PATH,
  getBlogTagPath,
} from "@/src/lib/constants/blog-routes.constants";
import { SITE_NAME } from "@/src/lib/constants/site.constants";
import type { SearchTagSuggestion } from "@/src/lib/types/search.types";
import HomeNoteDate from "./home-note-date";
import HomeSearch from "./home-search";
import WriteCtaButton from "./write-cta-button";

const PAPER_DOTS_ID = "home-paper-dots";

// Decorative quote of the note card, one line per ruled row, exactly as the
// design HTML writes it (including the half-spaces).
const QUOTE_LINES = [
  "«نوشتن یعنی آهسته‌تر فکر کردن؛",
  "آنجا که کلمات، ایده‌های پراکنده را",
  "به گفت‌وگویی ماندگار تبدیل می‌کنند.»",
] as const;

/** Static paper-dot texture behind the hero; decorative only. */
function PaperDots() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute inset-0 size-full text-border-strong opacity-35"
    >
      <defs>
        <pattern
          id={PAPER_DOTS_ID}
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="0.8" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${PAPER_DOTS_ID})`} />
    </svg>
  );
}

/** Hand-drawn marker stroke under one hero word; static, no animation. */
function MarkerStroke() {
  return (
    <svg
      viewBox="0 0 140 16"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute -bottom-1 start-0 h-3 w-full text-marker md:-bottom-1.5 md:h-3.5"
    >
      <path
        d="M3 11.5C34 7.5 92 4.5 137 9.5"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path
        d="M12 13.5C52 10.5 104 8.5 129 11.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

type NotebookCardProps = {
  suggestedTags: SearchTagSuggestion[];
};

/**
 * Ruled notebook page next to the hero title. The label, quote and signature
 * are decorative editorial copy from the design; the date is today's Tehran
 * date, and the chips are real suggested tag links when any exist.
 */
function NotebookCard({ suggestedTags }: NotebookCardProps) {
  const hasTags = suggestedTags.length > 0;

  return (
    <div className="flex justify-center px-2 py-2 lg:col-span-5 lg:justify-end lg:py-3">
      <figure className="relative w-full max-w-100 -rotate-1 overflow-hidden rounded-card border border-border bg-surface-notebook p-4 ps-8 shadow-card-hover md:-rotate-2 md:p-card md:ps-10">
        {/* Red notebook margin rule on the inline-start edge. The extra start
            padding keeps the text clear of the rule at every width. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 start-6 w-px bg-margin-rule opacity-60 md:start-8"
        />

        <div className="relative z-10 flex flex-col">
          <div className="relative flex items-center justify-between border-b border-rule-line py-1 md:py-2">
            <span className="text-label-sm text-subtle-foreground">
              یادداشت روزانه · صفحه ۴۲
            </span>
            {/* Absolute at the end of the row: the date takes no layout space,
                so the row keeps its size when the date appears after mount. */}
            <HomeNoteDate className="absolute end-0 top-1/2 -translate-y-1/2 text-label-sm tabular-nums text-subtle-foreground" />
          </div>

          {/* Each quote line draws its own rule and keeps the token line-height
              as row height, so the rules follow the text rhythm. */}
          <blockquote className="text-body-md text-foreground md:text-body-lg">
            {QUOTE_LINES.map((line) => (
              <span key={line} className="block border-b border-rule-line">
                {line}{" "}
              </span>
            ))}
          </blockquote>

          <figcaption className="flex justify-end border-b border-rule-line py-1 text-body-sm text-muted-foreground md:py-2">
            — از دفترچه تحریریه {SITE_NAME}
          </figcaption>

          {hasTags ? (
            <ul
              aria-label="موضوعات پیشنهادی"
              className="flex flex-wrap items-center gap-1 pt-2 md:gap-2 md:pt-4"
            >
              {suggestedTags.map((tag) => (
                <li key={tag.slug}>
                  <Chip
                    variant="action"
                    href={getBlogTagPath(tag.slug)}
                    className="min-h-11 md:min-h-9"
                  >
                    {tag.name}
                  </Chip>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </figure>
    </div>
  );
}

type HomeHeroProps = {
  suggestedTags: SearchTagSuggestion[];
};

export default function HomeHero({ suggestedTags }: HomeHeroProps) {
  return (
    <section className="relative isolate flex flex-col gap-8 overflow-hidden border-b border-border py-8 md:min-h-120 md:justify-center md:pb-8 md:pt-12">
      <PaperDots />

      <div className="relative z-10 grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-4 md:gap-6 lg:col-span-7">
          <h1 className="text-headline-lg text-foreground md:text-display-lg">
            جایی برای{" "}
            <span className="relative inline-block">
              <span className="relative z-10">نوشتن</span>
              <MarkerStroke />
            </span>{" "}
            و فکر کردن
          </h1>

          <p className="max-w-reading text-body-md text-muted-foreground md:text-body-lg">
            فضایی آرام برای ثبت ایده‌ها، خواندن جستارهای عمیق و گفت‌وگو بر سر
            کلماتی که می‌مانند. اینجا هر یادداشت، فرصتی برای مکث و اندیشیدن
            دوباره است.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1 md:gap-6">
            <WriteCtaButton />

            <Link
              href={BLOG_PATH}
              className="focus-ring motion-fast inline-flex min-h-11 items-center gap-1 rounded-control text-label-lg text-primary hover:text-primary-hover"
            >
              <span>شروع مطالعه</span>
              <ChevronIcon direction="end" className="size-4 shrink-0" />
            </Link>
          </div>

          <HomeSearch />
        </div>

        <NotebookCard suggestedTags={suggestedTags} />
      </div>
    </section>
  );
}
