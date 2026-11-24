// src/components/ui/filter-submit-button.tsx
"use client";

import { useFormStatus } from "react-dom";
import type { ComponentProps } from "react";
import { Button } from "@/src/components/common/Button";

type FilterSubmitButtonProps = Omit<ComponentProps<typeof Button>, "type" | "disabled">;

export default function FilterSubmitButton({
  children,
  ...props
}: FilterSubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      loading={pending}
      {...props}
    >
      {children}
    </Button>
  );
}