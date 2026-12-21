import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/src/lib/utils/ui.utils";
import FormError from "@/src/components/common/form-error";

export type InputVariant = "outline" | "filled" | "notebook";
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
  className?: string;
};

const sizeStyles: Record<InputSize, string> = {
  // 16px on mobile so iOS does not zoom the page on focus.
  sm: "h-9 text-body-md md:text-body-sm",
  md: "h-11 text-body-md",
  lg: "h-12 text-body-md",
};

const backgroundStyles: Record<InputVariant, string> = {
  outline: "bg-surface",
  filled: "bg-surface-muted",
  notebook: "bg-transparent",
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

  const borderStyles = error
    ? "border-danger"
    : isNotebook
      ? "rounded-none border-0 border-b-2 border-border"
      : variant === "filled"
        ? "border-transparent"
        : "border-border";

  // Hover must not repaint the border the focus utilities set.
  const hoverBorderStyles = error
    ? "hover:not-focus-visible:border-danger"
    : "hover:not-focus-visible:border-border-strong";

  const resolvedSizeStyles = isNotebook
    ? "min-h-11 py-1.5 text-body-md md:min-h-0"
    : sizeStyles[size];

  // Padding only grows when an adornment actually occupies that side.
  const paddingStyles = isNotebook
    ? cn(
        startAdornment ? "ps-8" : "ps-0",
        endAdornment ? "pe-11" : "pe-0",
      )
    : cn(
        startAdornment ? "ps-10" : size === "sm" ? "ps-3" : "ps-3.5",
        endAdornment ? "pe-11" : size === "sm" ? "pe-3" : "pe-3.5",
      );

  return (
    <div className={cn("flex w-full flex-col gap-1.5 text-start", className)}>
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

      <div className="relative w-full">
        <input
          id={inputId}
          type={type}
          dir={resolvedDir}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          className={cn(
            "w-full rounded-control border text-foreground transition-shadow motion-fast placeholder:text-subtle-foreground",
            "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-subtle-foreground disabled:opacity-60",
            isNotebook && "disabled:bg-transparent",
            "read-only:cursor-default read-only:bg-surface-muted",
            // A forced-LTR field still shows a Persian placeholder on the reading side.
            resolvedDir === "ltr" && "placeholder-shown:text-end",
            resolvedSizeStyles,
            backgroundStyles[variant],
            borderStyles,
            hoverBorderStyles,
            error
              ? "focus-ring-error"
              : "focus-ring focus-visible:border-primary",
            paddingStyles,
          )}
          {...inputProps}
        />
        {startAdornment ? (
          <span
            className={cn(
              "pointer-events-none absolute inset-y-0 start-0 flex items-center text-muted-foreground",
              isNotebook ? "ps-1" : "ps-3",
            )}
          >
            {startAdornment}
          </span>
        ) : null}
        {endAdornment ? (
          <span className="absolute inset-y-0 end-0 flex items-center pe-1.5">
            {endAdornment}
          </span>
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
