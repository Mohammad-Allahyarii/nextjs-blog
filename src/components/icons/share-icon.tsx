import type { IconProps } from "./icon.types";

export default function ShareIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 -960 960 960"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M336-646 626-520"
        stroke="currentColor"
        strokeWidth="48"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M336-314 626-440"
        stroke="currentColor"
        strokeWidth="48"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="240" cy="-680" r="100" />
      <circle cx="240" cy="-280" r="100" />
      <circle cx="720" cy="-480" r="100" />
    </svg>
  );
}
