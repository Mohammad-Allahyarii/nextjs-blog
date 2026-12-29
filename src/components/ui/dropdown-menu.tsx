"use client";

import Link from "next/link";
import {
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type ToggleEvent,
} from "react";
import IconButton from "@/src/components/common/IconButton";
import MoreIcon from "@/src/components/icons/more-icon";
import { usePopoverPosition } from "@/src/components/ui/use-popover-position";
import { cn } from "@/src/lib/utils/ui.utils";

type DropdownMenuProps = {
  label: string;
  trigger?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function DropdownMenu({
  label,
  trigger,
  children,
  className,
}: DropdownMenuProps) {
  const popoverId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  // The popover lives in the top layer, so the shared hook positions it against
  // the trigger once it opens, and keeps it placed while the page moves.
  usePopoverPosition({ open, triggerRef, panelRef: menuRef });

  function handleToggle(event: ToggleEvent<HTMLDivElement>) {
    setOpen(event.newState === "open");
  }

  return (
    <div className={cn("inline-flex", className)}>
      <IconButton
        ref={triggerRef}
        label={label}
        variant="outline"
        size="icon"
        popoverTarget={popoverId}
      >
        {trigger ?? <MoreIcon />}
      </IconButton>

      <div
        ref={menuRef}
        id={popoverId}
        popover="auto"
        onToggle={handleToggle}
        className="inset-auto m-0 min-w-48 overflow-hidden rounded-card border border-border bg-surface p-1 text-foreground shadow-card-hover"
      >
        <div className="flex flex-col">{children}</div>
      </div>
    </div>
  );
}

export type DropdownMenuItemVariant = "default" | "danger";

type DropdownMenuItemBase = {
  children: ReactNode;
  variant?: DropdownMenuItemVariant;
  disabled?: boolean;
  className?: string;
};

type DropdownMenuItemProps = DropdownMenuItemBase &
  (
    | { href: string; onClick?: never }
    | { href?: undefined; onClick?: ComponentProps<"button">["onClick"] }
  );

const itemStyles =
  "flex min-h-control-touch w-full items-center gap-2 rounded-control px-3 py-2 text-start text-body-sm motion-fast focus-ring disabled:pointer-events-none disabled:opacity-50 lg:min-h-control-sm";

function closeMenu(element: HTMLElement) {
  const popover = element.closest("[popover]");
  if (popover instanceof HTMLElement) popover.hidePopover();
}

export function DropdownMenuItem(props: DropdownMenuItemProps) {
  const { children, variant = "default", disabled = false, className } = props;
  const classes = cn(
    itemStyles,
    variant === "danger"
      ? "text-danger hover:bg-danger-soft"
      : "text-foreground hover:bg-surface-muted",
    className,
  );

  if (props.href !== undefined) {
    if (disabled) {
      return (
        <span aria-disabled="true" className={cn(classes, "opacity-50")}>
          {children}
        </span>
      );
    }

    return (
      <Link
        href={props.href}
        onClick={(event) => closeMenu(event.currentTarget)}
        className={classes}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={(event) => {
        props.onClick?.(event);
        closeMenu(event.currentTarget);
      }}
      className={classes}
    >
      {children}
    </button>
  );
}
