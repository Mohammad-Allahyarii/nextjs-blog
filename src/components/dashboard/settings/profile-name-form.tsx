"use client";

import { useState, type FormEvent } from "react";
import { useActionState } from "react";

import { updateProfileNameAction } from "@/src/app/dashboard/settings/profile/actions";
import { Button } from "@/src/components/common/Button";
import FormError from "@/src/components/common/form-error";
import Input from "@/src/components/common/input";
import { initialProfileNameFormState } from "@/src/lib/types/profile-settings.types";
import type { ProfileFieldName } from "@/src/lib/types/profile.types";
import { profileSchema } from "@/src/lib/validations/profile.schema";

type ProfileNameFormProps = {
  initialValues: { firstName: string; lastName: string };
};

export default function ProfileNameForm({
  initialValues,
}: ProfileNameFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateProfileNameAction,
    initialProfileNameFormState,
  );
  // Controlled inputs keep what the user typed after a server-side error.
  const [values, setValues] = useState(initialValues);
  const [clientErrors, setClientErrors] = useState<
    Partial<Record<ProfileFieldName, string>>
  >({});

  function handleChange(field: ProfileFieldName, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }));
    setClientErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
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
      className="flex flex-col gap-4"
    >
      <Input
        name="firstName"
        label="نام"
        placeholder="مثلاً علی"
        autoComplete="given-name"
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
        value={values.lastName}
        onChange={(event) =>
          handleChange("lastName", event.currentTarget.value)
        }
        error={clientErrors.lastName ?? state.fieldErrors?.lastName?.[0]}
      />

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
          <p className="text-body-sm text-muted-foreground">{state.message}</p>
        ) : null}
      </div>

      <div className="flex flex-row-reverse">
        <Button type="submit" variant="primary" size="md" loading={isPending}>
          ذخیره‌ی نام
        </Button>
      </div>
    </form>
  );
}
