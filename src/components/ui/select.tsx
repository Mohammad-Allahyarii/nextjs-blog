import { useId, type ComponentProps } from "react";
import FormError from "@/src/components/common/form-error";
import type { InputSize } from "@/src/components/common/input";
import ChevronIcon from "@/src/components/icons/chevron-icon";
import { cn } from "@/src/lib/utils/ui.utils";

export type SelectOption = { value: string; label: string };

type NativeSelectProps = Omit<ComponentProps<"select">, "size" | "className">;

export type SelectProps = NativeSelectProps & {
  options: SelectOption[];
  label?: string;
  hideLabel?: boolean;
  hint?: string;
  error?: string;
  size?: InputSize;
  className?: string;
};

// Heights match Input md: compact at lg, 44 touch below.
const sizeStyles: Record<InputSize, string> = {
  sm: "h-control-sm max-lg:h-control-touch ps-3.5 pe-9 text-body-sm max-lg:text-body-lg",
  md: "h-control-md max-lg:h-control-touch ps-3.5 pe-10 text-label-md max-lg:text-body-lg",
  lg: "h-control-touch ps-4 pe-10 text-body-md max-lg:text-body-lg",
};

const iconSizeStyles: Record<InputSize, string> = {
  sm: "size-icon-sm",
  md: "size-icon-md",
  lg: "size-icon-md",
};

export default function Select({
  options,
  label,
  hideLabel = false,
  hint,
  error,
  size = "md",
  className,
  id,
  required,
  ...selectProps
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const hintId = `${selectId}-hint`;
  const errorId = `${selectId}-error`;

  return (
    <div className={cn("flex w-full flex-col gap-1.5 text-start", className)}>
      {label ? (
        <label
          htmlFor={selectId}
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
          "relative w-full rounded-control border bg-surface text-foreground motion-fast",
          "has-[:disabled]:cursor-not-allowed has-[:disabled]:bg-surface-muted has-[:disabled]:opacity-60",
          "has-[:read-only]:bg-surface-muted",
          size === "sm"
            ? "h-control-sm max-lg:h-control-touch"
            : size === "lg"
              ? "h-control-touch"
              : "h-control-md max-lg:h-control-touch",
          error
            ? "border-danger hover:not-focus-within:border-danger field-ring-error"
            : "border-border hover:not-focus-within:border-border-strong field-ring",
        )}
      >
        <select
          id={selectId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          className={cn(
            "h-full w-full appearance-none border-0 bg-transparent text-foreground outline-none disabled:cursor-not-allowed disabled:opacity-60",
            sizeStyles[size],
          )}
          {...selectProps}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronIcon
          direction="down"
          className={cn(
            "pointer-events-none absolute inset-y-0 end-3 my-auto text-muted-foreground",
            iconSizeStyles[size],
          )}
        />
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
