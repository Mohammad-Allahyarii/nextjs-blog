"use client";

import { useState, type FormEvent } from "react";
import { useActionState } from "react";

import { updateProfileNameAction } from "@/src/app/dashboard/settings/profile/actions";
import { Button } from "@/src/components/common/Button";
import FormError from "@/src/components/common/form-error";
import Input from "@/src/components/common/input";
import {
  initialProfileNameFormState,
  type ProfileNameFormState,
} from "@/src/lib/types/profile-settings.types";
import type { ProfileFieldName } from "@/src/lib/types/profile.types";
import { profileSchema } from "@/src/lib/validations/profile.schema";

type NameValues = { firstName: string; lastName: string };

type ProfileNameFormProps = {
  initialValues: NameValues;
  /** Lets the identity card follow the fields while the user types. */
  onValuesChange?: (values: NameValues) => void;
};

export default function ProfileNameForm({
  initialValues,
  onValuesChange,
}: ProfileNameFormProps) {
  // The baseline for the reset button and the dirty check is the last save.
  const [savedValues, setSavedValues] = useState(initialValues);
  const [state, formAction, isPending] = useActionState(
    async (
      previous: ProfileNameFormState,
      formData: FormData,
    ): Promise<ProfileNameFormState> => {
      const result = await updateProfileNameAction(previous, formData);

      if (result.status === "success") {
        setSavedValues({
          firstName: String(formData.get("firstName") ?? ""),
          lastName: String(formData.get("lastName") ?? ""),
        });
      }

      return result;
    },
    initialProfileNameFormState,
  );
  // Controlled inputs keep what the user typed after a server-side error.
  const [values, setValues] = useState(initialValues);
  const [clientErrors, setClientErrors] = useState<
    Partial<Record<ProfileFieldName, string>>
  >({});

  const isDirty =
    values.firstName !== savedValues.firstName ||
    values.lastName !== savedValues.lastName;

  function updateValues(next: NameValues) {
    setValues(next);
    onValuesChange?.(next);
  }

  function handleChange(field: ProfileFieldName, value: string) {
    updateValues({ ...values, [field]: value });
    setClientErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  function handleReset() {
    updateValues(savedValues);
    setClientErrors({});
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const result = profileSchema.safeParse(values);

    if (result.success) {
      setClientErrors({});
      return;
    }

    // Blocking the submit keeps the Server Action from being called at all.
    event.preventDefault();

    const nextErrors: Partial<Record<ProfileFieldName, string>> = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0];
      if (
        (field === "firstName" || field === "lastName") &&
        !nextErrors[field]
      ) {
        nextErrors[field] = issue.message;
      }
    }
    setClientErrors(nextErrors);
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      className="flex min-w-0 flex-col gap-4"
    >
      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          name="firstName"
          label="نام"
          placeholder="مثلاً علی"
          autoComplete="given-name"
          dir="auto"
          value={values.firstName}
          onChange={(event) =>
            handleChange("firstName", event.currentTarget.value)
          }
          error={clientErrors.firstName ?? state.fieldErrors?.firstName?.[0]}
        />
        <Input
          name="lastName"
          label="نام خانوادگی"
          placeholder="مثلاً محمدی"
          autoComplete="family-name"
          dir="auto"
          value={values.lastName}
          onChange={(event) =>
            handleChange("lastName", event.currentTarget.value)
          }
          error={clientErrors.lastName ?? state.fieldErrors?.lastName?.[0]}
        />
      </div>

      <div aria-live="polite">
        {state.status === "error" && state.message ? (
          <FormError>{state.message}</FormError>
        ) : null}
        {state.status === "success" && state.message ? (
          <p className="text-body-sm font-medium text-success">
            {state.message}
          </p>
        ) : null}
        {state.status === "unchanged" && state.message ? (
          <p className="text-body-sm text-muted-foreground">
            {state.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-rule-line pt-4 sm:flex-row sm:items-center sm:justify-end">
        <Button
          type="button"
          variant="ghost"
          size="md"
          disabled={!isDirty || isPending}
          onClick={handleReset}
          className="w-full sm:w-auto"
        >
          بازنشانی
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="md"
          loading={isPending}
          disabled={!isDirty}
          className="w-full sm:w-auto"
        >
          ذخیره‌ی نام
        </Button>
      </div>
    </form>
  );
}
