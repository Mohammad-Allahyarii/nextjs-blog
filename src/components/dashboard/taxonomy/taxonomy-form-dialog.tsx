"use client";

import { useActionState, useId, useState, type FormEvent } from "react";
import { createCategoryImageUploadSignatureAction } from "@/src/app/dashboard/uploads/actions";
import CoverImageField from "@/src/components/dashboard/posts/cover-image-field";
import { Button } from "@/src/components/common/Button";
import FormError from "@/src/components/common/form-error";
import Input from "@/src/components/common/input";
import Dialog from "@/src/components/ui/dialog";
import Switch from "@/src/components/ui/switch";
import Textarea from "@/src/components/ui/textarea";
import { useToast } from "@/src/components/ui/toast";
import {
  initialTaxonomyActionState,
  type TaxonomyAction,
  type TaxonomyActionState,
  type TaxonomyFieldName,
} from "@/src/lib/types/taxonomy.types";
import {
  categoryInputSchema,
  mapTaxonomyFieldErrors,
  tagInputSchema,
} from "@/src/lib/validations/taxonomy.schema";

type TaxonomyFieldErrors = Partial<Record<TaxonomyFieldName, string[]>>;
type TaxonomyKind = "category" | "tag";

const NAME_HINT = "نامی که در فهرست نمایش داده می‌شود.";
const SLUG_HINT = "فقط حروف لاتین کوچک، عدد و خط تیره. مثال: web-development";
const SLUG_CHANGE_HINT = "تغییر نشانه‌ی آدرس، لینک‌های قبلی را از کار می‌اندازد.";
const DESCRIPTION_LABEL = "توضیحات";
const DESCRIPTION_HINT = "حداکثر ۲۰۰ کاراکتر";
const FILTER_LABEL = "نمایش در فیلتر دسته‌ها در صفحه‌ی مقالات";
const FILTER_HINT = "حداکثر ۸ دسته";

type TaxonomyFormDialogProps = {
  title: string;
  submitLabel: string;
  action: TaxonomyAction;
  kind: TaxonomyKind;
  initialValues: {
    id?: number;
    name: string;
    slug: string;
    description?: string | null;
    coverImage?: string | null;
    showInFilter?: boolean;
  };
  cloudName?: string;
  onClose: () => void;
  showSlugChangeWarning?: boolean;
};

export default function TaxonomyFormDialog({
  title,
  submitLabel,
  action,
  kind,
  initialValues,
  cloudName,
  onClose,
  showSlugChangeWarning = false,
}: TaxonomyFormDialogProps) {
  const formId = useId();
  const { toast } = useToast();
  const [name, setName] = useState(initialValues.name);
  const [slug, setSlug] = useState(initialValues.slug);
  const [description, setDescription] = useState(
    initialValues.description ?? "",
  );
  const [showInFilter, setShowInFilter] = useState(
    initialValues.showInFilter ?? false,
  );
  const [clientErrors, setClientErrors] = useState<TaxonomyFieldErrors>({});

  const isCategory = kind === "category";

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
    const parsed = isCategory
      ? categoryInputSchema.safeParse({
          name,
          slug,
          description,
          // The hidden field of the cover field submits this value.
          coverImage: new FormData(event.currentTarget).get("coverImage") ?? "",
          showInFilter,
        })
      : tagInputSchema.safeParse({ name });

    if (!parsed.success) {
      event.preventDefault();
      setClientErrors(mapTaxonomyFieldErrors(parsed.error));
      return;
    }

    setClientErrors({});
  }

  const fieldErrors: TaxonomyFieldErrors = {
    name: clientErrors.name ?? state.fieldErrors?.name,
    slug: clientErrors.slug ?? state.fieldErrors?.slug,
    description: clientErrors.description ?? state.fieldErrors?.description,
    coverImage: clientErrors.coverImage ?? state.fieldErrors?.coverImage,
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

        {isCategory ? (
          <>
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

            <Textarea
              name="description"
              label={DESCRIPTION_LABEL}
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              hint={DESCRIPTION_HINT}
              error={fieldErrors.description?.[0]}
            />

            <CoverImageField
              defaultValue={initialValues.coverImage ?? null}
              cloudName={cloudName}
              getSignature={createCategoryImageUploadSignatureAction}
              error={fieldErrors.coverImage?.[0]}
            />

            <Switch
              name="showInFilter"
              label={FILTER_LABEL}
              description={FILTER_HINT}
              checked={showInFilter}
              onChange={(event) => setShowInFilter(event.target.checked)}
            />
          </>
        ) : null}

        {state.status === "error" && state.message ? (
          <FormError>{state.message}</FormError>
        ) : null}
      </form>
    </Dialog>
  );
}
