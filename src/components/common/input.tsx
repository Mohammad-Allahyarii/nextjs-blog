import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/src/lib/utils/ui.utils";
import FormError from "@/src/components/common/form-error";

export type InputVariant = "outline" | "filled" | "notebook" | "underline";
export type InputSize = "sm" | "md" | "lg";

type NativeInputProps = Omit<ComponentProps<"input">, "size" | "className">;

export type InputProps = NativeInputProps & {
  variant?: InputVariant;
  size?: InputSize;
  label?: string;
  hideLabel?: boolean;
  hint?: string;
  error?: string;
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
  /**
   * Interactive control at the inline start, before the input. Unlike the
   * adornments, it takes pointer events and keeps its own focus ring.
   */
  startAction?: ReactNode;
  /**
   * The shell draws one ring on focus-within. Turn it off for fields where
   * the blinking caret is the focus indicator.
   */
  hideFocusRing?: boolean;
  className?: string;
};

// Single-line fields share the Button md height: compact at lg, 44 touch below.
const sizeStyles: Record<InputSize, string> = {
  sm: "h-control-sm max-lg:h-control-touch",
  md: "h-control-md max-lg:h-control-touch",
  lg: "h-control-touch",
};

// Text is at least 16px below lg, so iOS Safari does not zoom the page on focus.
const textStyles: Record<InputSize, string> = {
  sm: "text-body-sm max-lg:text-body-lg",
  md: "text-body-md max-lg:text-body-lg",
  lg: "text-body-md max-lg:text-body-lg",
};

const backgroundStyles: Record<InputVariant, string> = {
  outline: "bg-surface",
  filled: "bg-surface-muted",
  notebook: "bg-transparent",
  underline: "bg-transparent",
};

const LTR_INPUT_TYPES = ["email", "url", "tel", "password", "number"];

/** Single text-field primitive: markup, states and a11y wiring live here only. */
export default function Input({
  variant = "outline",
  size = "md",
  label,
  hideLabel = false,
  hint,
  error,
  startAdornment,
  endAdornment,
  startAction,
  hideFocusRing = false,
  className,
  id,
  type,
  dir,
  required,
  ...inputProps
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;

  const resolvedDir =
    dir ?? (type && LTR_INPUT_TYPES.includes(type) ? "ltr" : undefined);

  // The notebook variant is a single underline on the page, like the archive
  // search of the redesign; the other variants are full boxes.
  const isNotebook = variant === "notebook";
  // The underline variant is a bare ruled line: no box, no radius, no shadow
  // and no ring, so the caret is the only focus indicator.
  const isUnderline = variant === "underline";

  const borderStyles = error
    ? "border-danger"
    : isNotebook
      ? "rounded-none border-0 border-b-2 border-border"
      : variant === "filled"
        ? "border-transparent"
        : "border-border";

  // Hover must not repaint the border the field ring sets on focus.
  const hoverBorderStyles = error
    ? "hover:not-focus-within:border-danger"
    : "hover:not-focus-within:border-border-strong";

  const paddingStyles = isUnderline
    ? "ps-0 pe-0 pb-1 md:pb-2"
    : isNotebook
      ? cn(startAdornment ? "ps-1" : "ps-0", "pe-0")
      : cn(
          size === "sm" ? "ps-3.5" : "ps-4",
          endAdornment ? "pe-1.5" : size === "sm" ? "pe-3.5" : "pe-4",
        );

  const ringStyles = hideFocusRing
    ? undefined
    : error
      ? "field-ring-error"
      : "field-ring";

  // The underline shell draws one bottom line: border-strong at rest and
  // primary on focus-within. It has no fill, box or focus ring class.
  const underlineShellStyles = cn(
    "rounded-none border-0 border-b-2 bg-transparent",
    error
      ? "border-danger focus-within:border-danger"
      : "border-border-strong focus-within:border-primary",
    paddingStyles,
  );

  const boxShellStyles = cn(
    "rounded-control border text-foreground motion-fast",
    "has-[:disabled]:cursor-not-allowed has-[:disabled]:bg-surface-muted has-[:disabled]:opacity-60",
    "has-[:read-only]:bg-surface-muted",
    isNotebook && "has-[:disabled]:bg-transparent",
    sizeStyles[size],
    backgroundStyles[variant],
    borderStyles,
    hoverBorderStyles,
    ringStyles,
    paddingStyles,
  );

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-1.5 text-start",
        // The underline field draws its own clear button, so the native search
        // decorations are hidden for it.
        isUnderline && "search-clearable",
        className,
      )}
    >
      {label ? (
        <label
          htmlFor={inputId}
          className={cn(
            "text-label-md text-foreground",
            hideLabel && "sr-only",
          )}
        >
          {label}
          {required ? (
            <span aria-hidden="true" className="ms-1 text-danger">
              *
            </span>
          ) : null}
        </label>
      ) : null}

      {/* The shell owns the border, the background and the single focus ring. */}
      <div
        className={cn(
          "flex w-full min-w-0 items-center gap-2",
          isUnderline ? underlineShellStyles : boxShellStyles,
        )}
      >
        {startAction ? (
          <span className="flex shrink-0 items-center">{startAction}</span>
        ) : null}
        {startAdornment ? (
          <span className="pointer-events-none flex shrink-0 items-center text-muted-foreground">
            {startAdornment}
          </span>
        ) : null}
        <input
          id={inputId}
          type={type}
          dir={resolvedDir}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          className={cn(
            "w-full min-w-0 flex-1 border-0 bg-transparent p-0 text-foreground outline-none",
            "placeholder:text-subtle-foreground",
            "disabled:cursor-not-allowed disabled:opacity-60",
            "read-only:cursor-default",
            // A forced-LTR field still shows a Persian placeholder on the reading side.
            resolvedDir === "ltr" && "placeholder-shown:text-end",
            textStyles[size],
            isUnderline
              ? cn(
                  sizeStyles[size],
                  // The caret is the focus indicator for the underline field.
                  "caret-primary",
                  // Stay transparent when the browser fills or hovers the field.
                  "hover:bg-transparent focus:bg-transparent autofill:bg-transparent",
                  "[&:-webkit-autofill]:bg-transparent",
                )
              : "h-full",
          )}
          {...inputProps}
        />
        {endAdornment ? (
          <span className="flex shrink-0 items-center">{endAdornment}</span>
        ) : null}
      </div>

      {error ? (
        <FormError id={errorId}>{error}</FormError>
      ) : hint ? (
        <p id={hintId} className="text-body-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
