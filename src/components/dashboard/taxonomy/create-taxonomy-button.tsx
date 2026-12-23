"use client";

import { useState } from "react";
import TaxonomyFormDialog from "@/src/components/dashboard/taxonomy/taxonomy-form-dialog";
import { Button } from "@/src/components/common/Button";
import type { TaxonomyAction } from "@/src/lib/types/taxonomy.types";

type CreateTaxonomyButtonProps = {
  label: string;
  dialogTitle: string;
  action: TaxonomyAction;
  kind: "category" | "tag";
  cloudName?: string;
  className?: string;
};

export default function CreateTaxonomyButton({
  label,
  dialogTitle,
  action,
  kind,
  cloudName,
  className,
}: CreateTaxonomyButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button className={className} onClick={() => setOpen(true)}>
        {label}
      </Button>

      {/* Mounted only while open, so a previous error can never leak in. */}
      {open ? (
        <TaxonomyFormDialog
          title={dialogTitle}
          submitLabel="ساخت"
          action={action}
          kind={kind}
          cloudName={cloudName}
          initialValues={{ name: "", slug: "" }}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}
