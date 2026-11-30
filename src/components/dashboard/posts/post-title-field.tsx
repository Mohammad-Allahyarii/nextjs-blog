import { useId } from "react";

import FormError from "@/src/components/common/form-error";

const LABEL = "عنوان";
const PLACEHOLDER = "عنوان مقاله";

type PostTitleFieldProps = {
  defaultValue: string;
  error?: string;
};

export default function PostTitleField({
  defaultValue,
  error,
}: PostTitleFieldProps) {
  const titleId = useId();
  const errorId = `${titleId}-error`;

  return (
    <div className="flex w-full flex-col gap-1.5">
      <label htmlFor={titleId} className="sr-only">
        {LABEL}
      </label>

      <input
        id={titleId}
        name="title"
        type="text"
        placeholder={PLACEHOLDER}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="w-full bg-transparent text-headline-lg text-foreground motion-fast placeholder:text-subtle-foreground focus:outline-none md:text-headline-xl"
      />

      {error ? <FormError id={errorId}>{error}</FormError> : null}
    </div>
  );
}
