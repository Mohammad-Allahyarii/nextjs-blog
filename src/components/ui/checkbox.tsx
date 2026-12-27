import { useId, type ComponentProps } from "react";
import CheckIcon from "@/src/components/icons/check-icon";
import { cn } from "@/src/lib/utils/ui.utils";

type NativeInputProps = Omit<
  ComponentProps<"input">,
  "type" | "size" | "className"
>;

export type CheckboxProps = NativeInputProps & {
  /** Accessible name of the box. */
  label: string;
  className?: string;
};

/**
 * Checkbox on a native input, so keyboard and form submission follow the
 * platform. The 18px visual box sits in a label row that gives a 44px touch
 * target below lg.
 */
export default function Checkbox({
  label,
  className,
  id,
  disabled,
  ...inputProps
}: CheckboxProps) {
  const generatedId = useId();
  const checkboxId = id ?? generatedId;

  return (
    <label
      htmlFor={checkboxId}
      className={cn(
        "group inline-flex shrink-0 cursor-pointer items-center justify-center",
        "max-lg:min-h-control-touch max-lg:min-w-control-touch",
        disabled && "cursor-not-allowed",
        className,
      )}
    >
      <input
        id={checkboxId}
        type="checkbox"
        aria-label={label}
        disabled={disabled}
        className="peer sr-only"
        {...inputProps}
      />
      {/* 18px box: token colour on check, focus ring matches other controls. */}
      <span
        aria-hidden="true"
        className={cn(
          "grid size-icon-md shrink-0 place-items-center rounded-sm border border-border-strong bg-surface text-on-primary motion-fast group-hover:border-primary",
          "peer-checked:border-primary peer-checked:bg-primary",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary",
          "peer-disabled:opacity-50",
          "peer-checked:[&_svg]:opacity-100",
          "motion-reduce:transition-none",
        )}
      >
        <CheckIcon className="size-icon-sm opacity-0" />
      </span>
    </label>
  );
}
