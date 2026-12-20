import { cn } from "@/src/lib/utils/ui.utils";

const RULE_Y = [38, 54, 70, 86, 102, 118];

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
      className={cn("h-36 w-44 max-w-full", className)}
    >
      <rect
        x="38"
        y="12"
        width="104"
        height="120"
        rx="8"
        className="fill-surface-notebook stroke-border"
        strokeWidth="2"
      />
      <line
        x1="114"
        y1="12"
        x2="114"
        y2="132"
        className="stroke-margin-rule"
        strokeWidth="1.5"
        opacity="0.55"
      />
      {RULE_Y.map((y) => (
        <line
          key={y}
          x1="50"
          y1={y}
          x2="104"
          y2={y}
          className="stroke-rule-line"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ))}
      <g transform="rotate(-24 132 92)">
        <rect
          x="108"
          y="86"
          width="50"
          height="10"
          rx="4"
          className="fill-primary-soft stroke-primary"
          strokeWidth="2"
        />
        <line
          x1="158"
          y1="91"
          x2="166"
          y2="91"
          className="stroke-primary"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
