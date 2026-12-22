import type { IconProps } from "./icon.types";

export default function RefreshIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M20 11a8 8 0 0 0-14.7-2.6" />
      <path d="M4 4v4.5h4.5" />
      <path d="M4 13a8 8 0 0 0 14.7 2.6" />
      <path d="M20 20v-4.5h-4.5" />
    </svg>
  );
}
