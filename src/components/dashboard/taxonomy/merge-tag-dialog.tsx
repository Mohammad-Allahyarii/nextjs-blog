"use client";

import { useActionState, useId, useState, type FormEvent } from "react";
import { Button } from "@/src/components/common/Button";
import FormError from "@/src/components/common/form-error";
import Dialog from "@/src/components/ui/dialog";
import Select, { type SelectOption } from "@/src/components/ui/select";
import { useToast } from "@/src/components/ui/toast";
import {
  initialTaxonomyActionState,
  type TaxonomyAction,
  type TaxonomyActionState,
  type TaxonomyItem,
  type TaxonomyOption,
} from "@/src/lib/types/taxonomy.types";

type MergeTagDialogProps = {
  item: TaxonomyItem;
  options: TaxonomyOption[];
  action: TaxonomyAction;
  onClose: () => void;
};

export default function MergeTagDialog({
  item,
  options,
  action,
  onClose,
}: MergeTagDialogProps) {
  const formId = useId();
  const { toast } = useToast();
  const [targetId, setTargetId] = useState("");
  const [selectionError, setSelectionError] = useState<string | undefined>(
    undefined,
  );

  const [state, formAction, pending] = useActionState(
    async (previous: TaxonomyActionState, formData: FormData) => {
      const result = await action(previous, formData);

      if (result.status === "success" && result.message) {
        toast({ title: result.message, variant: "success" });
        onClose();
      }

      return result;
    },
    initialTaxonomyActionState,
  );

  const selectOptions: SelectOption[] = [
    { value: "", label: "انتخاب کنید" },
    ...options
      .filter((option) => option.id !== item.id)
      .map((option) => ({ value: String(option.id), label: option.name })),
  ];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (!targetId) {
      event.preventDefault();
      setSelectionError("برچسب مقصد را انتخاب کنید.");
    }
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title="ادغام برچسب"
      description={`همه‌ی مقاله‌های «${item.name}» به برچسب انتخاب‌شده منتقل می‌شوند و این برچسب حذف می‌شود.`}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={pending}>
            انصراف
          </Button>
          <Button type="submit" form={formId} loading={pending}>
            ادغام
          </Button>
        </>
      }
    >
      <form
        id={formId}
        action={formAction}
        onSubmit={handleSubmit}
        className="flex flex-col gap-4"
      >
        <input type="hidden" name="sourceId" value={item.id} />

        <Select
          name="targetId"
          label="برچسب مقصد"
          value={targetId}
          onChange={(event) => {
            setTargetId(event.target.value);
            setSelectionError(undefined);
          }}
          options={selectOptions}
          error={selectionError}
        />

        {state.status === "error" && state.message ? (
          <FormError>{state.message}</FormError>
        ) : null}
      </form>
    </Dialog>
  );
}
