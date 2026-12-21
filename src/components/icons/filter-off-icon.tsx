type FilterOffIconProps = {
  className?: string;
};

export default function FilterOffIcon({ className }: FilterOffIconProps) {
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
      <path d="M4 5h16l-6 7v6l-4 2v-8L4 5Z" />
      <path d="m4 4 16 16" />
    </svg>
  );
}
