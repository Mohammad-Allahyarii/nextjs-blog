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
    <div className={cn("flex w-full flex-col gap-1.5 text-start transition-all duration-200", className)}>
      <label
        htmlFor={switchId}
        className="flex cursor-pointer items-start justify-between gap-4"
      >
        <span className="flex flex-col gap-1 text-start">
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
          {/* Track. The focus ring is drawn here because the input is hidden. */}
          <span
            aria-hidden="true"
            className={cn(
              "block h-6 w-11 rounded-full bg-border",
              "peer-checked:bg-primary",
              "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-soft",
              "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
            )}
          />
          {/* Thumb. `rtl:` counter-translates so it still travels inward. */}
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute start-0.5 top-0.5 size-5 rounded-full bg-on-primary motion-fast",
              "peer-checked:translate-x-5 rtl:peer-checked:-translate-x-5",
            )}
          />
        </span>
      </label>
    </div>
  );
}
