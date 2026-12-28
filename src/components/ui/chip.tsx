import Link from "next/link";
import type { ReactNode } from "react";

import IconButton from "@/src/components/common/IconButton";
import CloseIcon from "@/src/components/icons/close-icon";
import { cn } from "@/src/lib/utils/ui.utils";

export type ChipVariant = "action" | "input" | "with-icon";

export type ChipProps = {
  children: ReactNode;
  /**
   * `action`: filter chip that can be active. `input`: tag chip with an
   * optional remove button. `with-icon`: chip with a leading icon.
   */
  variant?: ChipVariant;
  /** Marks the current chip of a filter row. */
  active?: boolean;
  /** Leading icon of a `with-icon` chip. */
  icon?: ReactNode;
  /** Renders the chip as a link to this address. */
  href?: string;
  /** Click handler of a button chip (a chip without `href`). */
  onClick?: () => void;
  /** Removes an `input` chip; adds the trailing remove button. */
  onRemove?: () => void;
  /** Accessible label of the remove button. */
  removeLabel?: string;
  disabled?: boolean;
  className?: string;
};

// Chips keep a 36px desktop row (32px for input chips) and grow to a 44px
// touch target below lg. No page overrides their height.
const BASE =
  "inline-flex shrink-0 items-center whitespace-nowrap rounded-chip text-label-md motion-fast focus-ring";

const VARIANT_STYLES: Record<ChipVariant, string> = {
  action: "min-h-9 max-lg:min-h-11 gap-1.5 px-4",
  input:
    "min-h-8 max-lg:min-h-10 gap-2 bg-primary-soft pe-2 ps-3 text-primary-soft-foreground",
  "with-icon": "min-h-9 max-lg:min-h-11 gap-1.5 px-4",
};

const ACTIVE_STYLES = "bg-primary text-on-primary hover:bg-primary-hover";
const INACTIVE_STYLES =
  "bg-primary-soft text-primary-soft-foreground hover:bg-primary hover:text-on-primary";

// The remove button keeps a 24px visual square. Below lg a centred pseudo
// element gives it a 44px hit area without adding height to the chip; the
// chip gap keeps that hit area clear of neighbouring chips.
const REMOVE_BUTTON_CLASS =
  "relative -me-1.5 size-6 max-lg:size-6 shrink-0 text-primary-soft-foreground hover:bg-primary hover:text-on-primary [&_svg]:size-icon-sm max-lg:after:absolute max-lg:after:-inset-2.5 max-lg:after:content-['']";

/** Pill-shaped chip shared by filter rows, tag lists and the tag input. */
export default function Chip({
  children,
  variant = "action",
  active = false,
  icon,
  href,
  onClick,
  onRemove,
  removeLabel = "حذف",
  disabled = false,
  className,
}: ChipProps) {
  if (variant === "input") {
    return (
      <span
        className={cn(
          BASE,
          VARIANT_STYLES.input,
          onRemove === undefined && "pe-3",
          className,
        )}
      >
        {children}
        {onRemove !== undefined ? (
          <IconButton
            label={removeLabel}
            size="icon-sm"
            onClick={onRemove}
            disabled={disabled}
            className={REMOVE_BUTTON_CLASS}
          >
            <CloseIcon />
          </IconButton>
        ) : null}
      </span>
    );
  }

  const classes = cn(
    BASE,
    VARIANT_STYLES[variant],
    variant === "action" && active ? ACTIVE_STYLES : INACTIVE_STYLES,
    disabled && "pointer-events-none opacity-50",
    className,
  );

  const content = (
    <>
      {icon !== undefined ? (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center">
          {icon}
        </span>
      ) : null}
      {children}
    </>
  );

  if (href !== undefined) {
    return (
      <Link
        href={href}
        aria-current={variant === "action" && active ? "page" : undefined}
        className={classes}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={variant === "action" ? active : undefined}
      className={classes}
    >
      {content}
    </button>
  );
}
