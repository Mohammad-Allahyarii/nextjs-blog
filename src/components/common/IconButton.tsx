import type { ReactNode } from "react";

import { Button, type ButtonProps } from "@/src/components/common/Button";

type IconButtonSize = "icon" | "icon-sm" | "icon-lg";

export type IconButtonProps = Omit<
  ButtonProps,
  "children" | "aria-label" | "size"
> & {
  /** Accessible name of the button. */
  label: string;
  /** The icon element shown inside the button. */
  children: ReactNode;
  size?: IconButtonSize;
};

/**
 * Icon-only button. It uses the same variants, focus ring and motion rules as
 * Button, with square control tokens and the matching icon size.
 */
export default function IconButton({
  label,
  size = "icon",
  variant = "ghost",
  children,
  ...props
}: IconButtonProps) {
  return (
    <Button variant={variant} size={size} aria-label={label} {...props}>
      {children}
    </Button>
  );
}
