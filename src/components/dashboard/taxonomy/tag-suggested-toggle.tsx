"use client";

import { useActionState } from "react";

import Badge from "@/src/components/ui/badge";
import { useToast } from "@/src/components/ui/toast";
import {
  initialTaxonomyActionState,
  type TaxonomyAction,
  type TaxonomyActionState,
} from "@/src/lib/types/taxonomy.types";
import { cn } from "@/src/lib/utils/ui.utils";

const ON_LABEL = "پیشنهاد می‌شود";
const OFF_LABEL = "پیشنهاد نمی‌شود";

type TagSuggestedToggleProps = {
  id: number;
  name: string;
  isSuggested: boolean;
  action: TaxonomyAction;
};

/**
 * Switches the suggestion flag of one tag. The button submits the opposite of
 * the current state, so a click always flips it.
 */
export default function TagSuggestedToggle({
  id,
  name,
  isSuggested,
  action,
}: TagSuggestedToggleProps) {
  const { toast } = useToast();

  const [, formAction, pending] = useActionState(
    async (
      previous: TaxonomyActionState,
      formData: FormData,
    ): Promise<TaxonomyActionState> => {
      const result = await action(previous, formData);

      if (result.status === "success" && result.message) {
        toast({ title: result.message, variant: "success" });
      } else if (result.status === "error" && result.message) {
        toast({ title: result.message, variant: "danger" });
      }

      return result;
    },
    initialTaxonomyActionState,
  );

  return (
    <form action={formAction} className="inline-flex">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="isSuggested" value={isSuggested ? "false" : "true"} />

      <button
        type="submit"
        disabled={pending}
        aria-pressed={isSuggested}
        aria-label={
          isSuggested
            ? `برداشتن پیشنهاد «${name}»`
            : `پیشنهادکردن «${name}»`
        }
        className={cn(
          "rounded-chip focus-ring motion-fast",
          pending && "cursor-progress opacity-60",
        )}
      >
        <Badge
          variant={isSuggested ? "success" : "neutral"}
          dot
          className="hover:bg-surface-muted"
        >
          {isSuggested ? ON_LABEL : OFF_LABEL}
        </Badge>
      </button>
    </form>
  );
}
