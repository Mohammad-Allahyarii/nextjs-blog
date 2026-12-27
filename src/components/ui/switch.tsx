import { useId, type ComponentProps } from "react";
import { cn } from "@/src/lib/utils/ui.utils";

type NativeInputProps = Omit<
  ComponentProps<"input">,
  "size" | "className" | "type" | "role"
>;

export type SwitchProps = NativeInputProps & {
  label: string;
  description?: string;
  className?: string;
};

/**
 * Switch built on a native checkbox, so keyboard and form submission behave
 * like the platform. A checked box submits "on" and an unchecked one submits
 * nothing, which the server schema maps back to a boolean.
 */
export default function Switch({
  label,
  description,
  className,
  id,
  ...inputProps
}: SwitchProps) {
  const generatedId = useId();
  const switchId = id ?? generatedId;
  const descriptionId = `${switchId}-description`;

  return (
    <div className={cn("flex w-full flex-col gap-1.5 text-start", className)}>
      <label
        htmlFor={switchId}
        className={cn(
          "flex cursor-pointer items-start justify-between gap-4",
          "max-lg:min-h-control-touch max-lg:items-center",
          "has-[:disabled]:cursor-not-allowed",
        )}
      >
        <span className="flex min-w-0 flex-col gap-1 text-start">
          <span className="text-body-sm font-medium text-foreground">
            {label}
          </span>
          {description ? (
            <span
              id={descriptionId}
              className="text-body-sm text-muted-foreground"
            >
              {description}
            </span>
          ) : null}
        </span>

        <span className="relative inline-flex shrink-0">
          <input
            id={switchId}
            type="checkbox"
            role="switch"
            aria-describedby={description ? descriptionId : undefined}
            className="peer sr-only"
            {...inputProps}
          />

          {/* Track: smooth color change + subtle press feedback. */}
          <span
            aria-hidden="true"
            className={cn(
              "block h-7 w-12 rounded-chip border-2 border-transparent bg-surface-muted",
              "transition-colors motion-fast",
              "peer-checked:bg-primary",
              "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary",
              "peer-disabled:opacity-50",
              "motion-reduce:transition-none",
            )}
          />

          {/* Thumb: slides to the other end when checked.
              `rtl:` counter-translates so it still travels inward. */}
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute start-0.5 top-0.5 size-6 rounded-chip bg-surface shadow-sm",
              "transition-transform motion-fast",
              "peer-checked:translate-x-5 rtl:peer-checked:-translate-x-5",
              "motion-reduce:transition-none",
            )}
          />
        </span>
      </label>
    </div>
  );
}