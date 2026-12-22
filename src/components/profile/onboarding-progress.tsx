import { toPersianDigits } from "@/src/lib/utils/digits.utils";
import { cn } from "@/src/lib/utils/ui.utils";

const STEPS = [
  { number: 1, label: "مشخصات" },
  { number: 2, label: "خوش‌آمدگویی" },
] as const;

type OnboardingProgressProps = {
  /** Current step of the two-step onboarding flow. */
  step: 1 | 2;
};

/** Two-step indicator: step counter, two pills and a two-segment progress bar. */
export default function OnboardingProgress({ step }: OnboardingProgressProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-label-md text-primary tabular-nums">
          مرحله {toPersianDigits(String(step))} از{" "}
          {toPersianDigits(String(STEPS.length))}
        </span>

        <ol aria-label="مراحل تکمیل حساب" className="flex flex-wrap items-center gap-1.5">
          {STEPS.map((item) => {
            const isActive = step >= item.number;

            return (
              <li key={item.number}>
                <span
                  className={cn(
                    "inline-flex min-h-9 items-center rounded-chip px-3 text-label-sm",
                    isActive
                      ? "bg-primary-soft text-primary-soft-foreground"
                      : "bg-surface-muted text-muted-foreground",
                  )}
                >
                  {toPersianDigits(String(item.number))}. {item.label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div aria-hidden="true" className="grid grid-cols-2 gap-2">
        {STEPS.map((item) => (
          <span
            key={item.number}
            className={cn(
              "h-1.5 rounded-chip",
              step >= item.number ? "bg-primary" : "bg-surface-muted",
            )}
          />
        ))}
      </div>
    </div>
  );
}
