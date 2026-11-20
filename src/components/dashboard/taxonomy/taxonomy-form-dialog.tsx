"use client";

import { useActionState, useId, useState, type FormEvent } from "react";
import { z } from "zod";
import { Button } from "@/src/components/common/Button";
import FormError from "@/src/components/common/form-error";
import Input from "@/src/components/common/input";
import Dialog from "@/src/components/ui/dialog";
import { useToast } from "@/src/components/ui/toast";
import {
  initialTaxonomyActionState,
  type TaxonomyAction,
  type TaxonomyActionState,
} from "@/src/lib/types/taxonomy.types";
import { taxonomyInputSchema } from "@/src/lib/validations/taxonomy.schema";

type TaxonomyField = "name" | "slug";
type TaxonomyFieldErrors = Partial<Record<TaxonomyField, string[]>>;

const NAME_HINT = "نامی که در فهرست نمایش داده می‌شود.";
const SLUG_HINT = "فقط حروف لاتین کوچک، عدد و خط تیره. مثال: web-development";
const SLUG_CHANGE_HINT = "تغییر نشانه‌ی آدرس، لینک‌های قبلی را از کار می‌اندازد.";

type TaxonomyFormDialogProps = {
  title: string;
  submitLabel: string;
  action: TaxonomyAction;
  initialValues: { id?: number; name: string; slug: string };
  onClose: () => void;
  showSlugChangeWarning?: boolean;
};

export default function TaxonomyFormDialog({
  title,
  submitLabel,
  action,
  initialValues,
  onClose,
  showSlugChangeWarning = false,
}: TaxonomyFormDialogProps) {
  const formId = useId();
  const { toast } = useToast();
  const [name, setName] = useState(initialValues.name);
  const [slug, setSlug] = useState(initialValues.slug);
  const [clientErrors, setClientErrors] = useState<TaxonomyFieldErrors>({});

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

  // Checked with the same schema as the server, so an invalid value never
  // reaches the action.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const parsed = taxonomyInputSchema.safeParse({ name, slug });

    if (!parsed.success) {
      event.preventDefault();
      const { fieldErrors } = z.flattenError(parsed.error);
      setClientErrors({ name: fieldErrors.name, slug: fieldErrors.slug });
      return;
    }

    setClientErrors({});
  }

  const fieldErrors: TaxonomyFieldErrors = {
    name: clientErrors.name ?? state.fieldErrors?.name,
    slug: clientErrors.slug ?? state.fieldErrors?.slug,
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={pending}>
            انصراف
          </Button>
          <Button type="submit" form={formId} loading={pending}>
            {submitLabel}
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
        {initialValues.id === undefined ? null : (
          <input type="hidden" name="id" value={initialValues.id} />
        )}

        <Input
          name="name"
          label="نام"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="off"
          hint={NAME_HINT}
          error={fieldErrors.name?.[0]}
        />

        <Input
          name="slug"
          label="نشانه‌ی آدرس"
          dir="ltr"
          autoComplete="off"
          value={slug}
          onChange={(event) => setSlug(event.target.value)}
          hint={showSlugChangeWarning ? SLUG_CHANGE_HINT : SLUG_HINT}
          error={fieldErrors.slug?.[0]}
        />

        {state.status === "error" && state.message ? (
          <FormError>{state.message}</FormError>
        ) : null}
      </form>
    </Dialog>
  );
}
