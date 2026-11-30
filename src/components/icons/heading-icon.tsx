import type { IconProps } from "./icon.types";

export default function HeadingIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 -960 960 960"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M430-160v-540H200v-100h560v100H530v540H430Z" />
    </svg>
  );
}
