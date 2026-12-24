import { useId } from "react";

import FormError from "@/src/components/common/form-error";

const LABEL = "عنوان نوشته";
const PLACEHOLDER = "عنوان نوشته را اینجا بنویسید...";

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
    <div className="flex w-full min-w-0 flex-col gap-1.5">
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
        className="w-full min-w-0 border-0 bg-transparent p-0 text-headline-md text-foreground motion-fast placeholder:text-subtle-foreground focus-visible:outline-none md:text-headline-lg"
      />

      {error ? <FormError id={errorId}>{error}</FormError> : null}
    </div>
  );
}
