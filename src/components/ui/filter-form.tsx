"use client";

import Form from "next/form";
import { useProgress } from "@bprogress/next";
import type { FormEvent, ReactNode } from "react";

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

// next/form skips its own navigation for these submitter overrides, so the
// bar must not start for them either.
function hasUnsupportedSubmitter(submitter: HTMLElement): boolean {
  const encType = submitter.getAttribute("formEncType");
  if (encType !== null && encType !== "application/x-www-form-urlencoded") {
    return true;
  }

  const method = submitter.getAttribute("formMethod");
  if (method !== null && method !== "get") return true;

  const target = submitter.getAttribute("formTarget");
  if (target !== null && target !== "_self") return true;

  const action = submitter.getAttribute("formAction");
  return action !== null && /^\s*javascript:/i.test(action);
}

// Build the same URL next/form navigates to: the action path plus every form
// field, including the submitter's own name and value.
function getTargetUrl(
  action: string,
  form: HTMLFormElement,
  submitter: HTMLElement | null,
): URL | null {
  let href = action;

  if (submitter !== null) {
    if (hasUnsupportedSubmitter(submitter)) return null;

    const submitterAction = submitter.getAttribute("formAction");
    if (submitterAction !== null) href = submitterAction;
  }

  const target = new URL(href, window.location.href);

  // A GET form overwrites the query of the action URL with its fields.
  if (target.searchParams.size > 0) target.search = "";

  const formData =
    submitter === null ? new FormData(form) : new FormData(form, submitter);

  for (const [name, entry] of formData) {
    const value = typeof entry === "string" ? entry : entry.name;
    target.searchParams.append(name, value);
  }

  return target;
}

// Compare the same parts the progress library compares.
function isSameUrl(target: URL, current: URL): boolean {
  return (
    target.protocol === current.protocol &&
    target.host === current.host &&
    target.pathname === current.pathname &&
    target.search === current.search
  );
}

export default function FilterForm({
  action,
  stateKey,
  preservedParams,
  className,
  children,
}: FilterFormProps) {
  const { start } = useProgress();

  // Submitting a new search always starts from the first page, so "page" is never kept.
  const hiddenFields = Object.entries(preservedParams ?? {}).flatMap(
    ([name, value]) =>
      name === "page" || value === undefined || value === ""
        ? []
        : [{ name, value }],
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Only start the bar. next/form keeps its own navigation behavior.
    if (event.defaultPrevented) return;

    const submitter =
      event.nativeEvent instanceof SubmitEvent
        ? event.nativeEvent.submitter
        : null;
    const target = getTargetUrl(action, event.currentTarget, submitter);
    if (target === null) return;

    // Next replaces the history state when the URL does not change, so no
    // route transition would stop the bar. Skip the start in that case.
    if (isSameUrl(target, new URL(window.location.href))) return;

    start();
  }

  return (
    <Form
      key={stateKey}
      action={action}
      onSubmit={handleSubmit}
      className={className}
    >
      {hiddenFields.map(({ name, value }) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {children}
    </Form>
  );
}
