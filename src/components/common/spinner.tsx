import { cn } from "@/src/lib/utils/ui.utils";

type SpinnerProps = {
  className?: string;
};

/**
 * Shared loading spinner. Callers size it with a class; Button sizes it
 * through its `[&_svg]` rule. Rotation stops when motion is reduced.
 */
export default function Spinner({ className }: SpinnerProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("animate-spin motion-reduce:animate-none", className)}
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="3"
        opacity="0.25"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
