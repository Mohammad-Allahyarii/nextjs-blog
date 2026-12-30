import type { IconProps } from "./icon.types";

export default function BarChartIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 -960 960 960"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M120-160v-640h80v640h-80Zm200 0v-400h80v400h-80Zm200 0v-240h80v240h-80Zm200 0v-520h80v520h-80Z" />
    </svg>
  );
}
