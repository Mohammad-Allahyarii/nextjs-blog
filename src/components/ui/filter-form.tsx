import Form from "next/form";
import type { ReactNode } from "react";

export type PreservedParams = Readonly<Record<string, string | undefined>>;

type FilterFormProps = {
  /** Path of the page that renders this form. Must start with "/". */
  action: string;
  /** Changes whenever any displayed default value changes. Remounts the form. */
  stateKey: string;
  /** URL params to keep on submit. Must not contain fields of this form. Never include "page". */
  preservedParams?: PreservedParams;
  className?: string;
  children: ReactNode;
};

export default function FilterForm({
  action,
  stateKey,
  preservedParams,
  className,
  children,
}: FilterFormProps) {
  // Submitting a new search always starts from the first page, so "page" is never kept.
  const hiddenFields = Object.entries(preservedParams ?? {}).flatMap(
    ([name, value]) =>
      name === "page" || value === undefined || value === ""
        ? []
        : [{ name, value }],
  );

  return (
    <Form key={stateKey} action={action} className={className}>
      {hiddenFields.map(({ name, value }) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {children}
    </Form>
  );
}
