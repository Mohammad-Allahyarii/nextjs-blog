"use client";

import { useState } from "react";
import TaxonomyFormDialog from "@/src/components/dashboard/taxonomy/taxonomy-form-dialog";
import { Button } from "@/src/components/common/Button";
import type { TaxonomyAction } from "@/src/lib/types/taxonomy.types";

type CreateTaxonomyButtonProps = {
  label: string;
  dialogTitle: string;
  action: TaxonomyAction;
};

export default function CreateTaxonomyButton({
  label,
  dialogTitle,
  action,
}: CreateTaxonomyButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>{label}</Button>

      {/* Mounted only while open, so a previous error can never leak in. */}
      {open ? (
        <TaxonomyFormDialog
          title={dialogTitle}
          submitLabel="ساخت"
          action={action}
          initialValues={{ name: "", slug: "" }}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}
