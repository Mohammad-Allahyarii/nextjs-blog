import { cn } from "@/src/lib/utils/ui.utils";

const RULE_Y = [36, 54, 72, 90, 108];

/** Small ruled-notebook illustration for empty states. Uses design tokens only. */
export default function NotebookIllustration({
  className,
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 180 144"
      aria-hidden="true"
      focusable="false"
      className={cn("h-32 w-40 max-w-full md:h-36 md:w-44", className)}
    >
      {/* Soft desk shadow under the page. */}
      <rect
        x="30"
        y="18"
        width="112"
        height="114"
        rx="10"
        className="fill-surface-muted"
      />
      <rect
        x="24"
        y="12"
        width="112"
        height="114"
        rx="10"
        className="fill-surface-notebook stroke-border"
        strokeWidth="1.5"
      />
      <line
        x1="112"
        y1="14"
        x2="112"
        y2="124"
        className="stroke-margin-rule"
        strokeWidth="1.5"
        opacity="0.7"
      />
      {RULE_Y.map((y) => (
        <line
          key={y}
          x1="34"
          y1={y}
          x2="126"
          y2={y}
          className="stroke-rule-line"
          strokeWidth="1.2"
        />
      ))}
      {/* Bookmark ribbon. */}
      <path d="M42 12H54V32L48 27L42 32V12Z" className="fill-primary" />
      {/* Resting pencil. The amber marker token is reserved for the hero title. */}
      <g transform="translate(128, 72) rotate(28)">
        <rect
          x="0"
          y="0"
          width="8"
          height="44"
          rx="2"
          className="fill-primary-soft stroke-primary-hover"
          strokeWidth="1.2"
        />
        <polygon
          points="0,44 8,44 4,53"
          className="fill-primary-soft stroke-primary-hover"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <polygon points="2.5,49 5.5,49 4,53" className="fill-foreground" />
        <rect
          x="0"
          y="-5"
          width="8"
          height="5"
          rx="1.5"
          className="fill-margin-rule stroke-primary-hover"
          strokeWidth="1.2"
        />
      </g>
    </svg>
  );
}
