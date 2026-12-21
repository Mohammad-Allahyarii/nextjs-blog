import WriteCtaButton from "./write-cta-button";

const SECTION_ID = "write-cta-heading";
const RULED_LINES_ID = "home-cta-ruled-lines";

/** Faint ruled notebook lines behind the CTA band; decorative only. */
function RuledLines() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute inset-0 size-full text-rule-line"
    >
      <defs>
        <pattern
          id={RULED_LINES_ID}
          width="100"
          height="36"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="35"
            x2="100"
            y2="35"
            stroke="currentColor"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${RULED_LINES_ID})`} />
    </svg>
  );
}

export default function WriteCta() {
  return (
    <section
      aria-labelledby={SECTION_ID}
      className="relative isolate overflow-hidden rounded-card border border-border bg-surface-notebook p-card ps-8 shadow-card md:p-featured md:ps-16"
    >
      <RuledLines />
      {/* Notebook margin rule on the inline-start edge. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 start-6 w-px bg-margin-rule opacity-60 md:start-10"
      />

      <div className="relative z-10 flex flex-col items-start gap-4 py-1 md:flex-row md:items-center md:justify-between md:gap-6 md:py-2">
        <div className="flex flex-col gap-1">
          <h2
            id={SECTION_ID}
            className="text-headline-md text-foreground md:text-headline-lg"
          >
            نوشتن را همین امروز شروع کن
          </h2>
          <p className="max-w-reading text-body-md text-muted-foreground">
            اگر شما نیز در پی خلق نوشته‌هایی عمیق و ماندگار هستید، با ما همراه
            شوید.
          </p>
        </div>

        <WriteCtaButton className="w-full md:w-auto" />
      </div>
    </section>
  );
}
