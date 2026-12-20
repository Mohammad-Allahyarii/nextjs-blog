import { cn } from "@/src/lib/utils/ui.utils";

const RULE_LINES = [0, 1, 2, 3, 4, 5, 6];

type NotebookCoverProps = {
  /** Large letter on the page: the first letter of the title or category name. */
  letter: string;
  className?: string;
};

/**
 * Cover fallback for cards without an image: a ruled notebook page with a
 * vertical margin line and the first letter of the title. Decorative only, so
 * the card title stays the single source of the text.
 */
export default function NotebookCover({ letter, className }: NotebookCoverProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative isolate flex size-full items-center justify-center overflow-hidden rounded-control border border-border bg-surface-notebook",
        className,
      )}
    >
      <span className="pointer-events-none absolute inset-0 flex flex-col justify-evenly py-5">
        {RULE_LINES.map((line) => (
          <span key={line} className="block h-px w-full bg-rule-line" />
        ))}
      </span>
      <span className="pointer-events-none absolute inset-y-0 start-7 w-px bg-margin-rule opacity-55" />
      <span className="relative ps-8 text-display-lg text-primary/20">
        {letter}
      </span>
    </div>
  );
}
