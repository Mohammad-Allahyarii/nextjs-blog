import Link from "next/link";

import ChevronIcon from "@/src/components/icons/chevron-icon";
import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";
import HomeSearch from "./home-search";
import WriteCtaButton from "./write-cta-button";

const PAPER_DOTS_ID = "home-paper-dots";

/** Static paper-dot texture behind the hero; decorative only. */
function PaperDots() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute inset-0 size-full text-border opacity-40"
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
      className="pointer-events-none absolute -bottom-1.5 start-0 h-3.5 w-full text-marker"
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

export default function HomeHero() {
  return (
    <section className="relative isolate flex flex-col gap-8 overflow-hidden border-b border-border pb-section pt-2">
      <PaperDots />

      <div className="relative z-10 flex flex-col gap-6">
        <h1 className="max-w-reading text-display-lg-mobile text-foreground md:text-display-lg">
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

        <div className="flex flex-wrap items-center gap-4">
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
    </section>
  );
}
