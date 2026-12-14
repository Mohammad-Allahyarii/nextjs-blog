"use client";

import { useActionState, useState } from "react";
import MergeTagDialog from "@/src/components/dashboard/taxonomy/merge-tag-dialog";
import TaxonomyFormDialog from "@/src/components/dashboard/taxonomy/taxonomy-form-dialog";
import ConfirmDialog from "@/src/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuItem,
} from "@/src/components/ui/dropdown-menu";
import { useToast } from "@/src/components/ui/toast";
import {
  initialTaxonomyActionState,
  type TaxonomyAction,
  type TaxonomyActionState,
  type TaxonomyItem,
  type TaxonomyOption,
} from "@/src/lib/types/taxonomy.types";
import { cn } from "@/src/lib/utils/ui.utils";

type TaxonomyKind = "category" | "tag";
type TaxonomyDialogKind = "edit" | "delete" | "merge";

const kindLabels: Record<TaxonomyKind, string> = {
  category: "دسته‌بندی",
  tag: "برچسب",
};

type DeleteDialogProps = {
  item: TaxonomyItem;
  kind: TaxonomyKind;
  label: string;
  action: TaxonomyAction;
  onClose: () => void;
};

// A tag can be removed while posts use it, so the dialog says what those posts
// lose before the admin confirms.
function deleteDescription(item: TaxonomyItem, kind: TaxonomyKind): string {
  const lostTag =
    kind === "tag" && item.postCount > 0
      ? ` و ${item.postCount.toLocaleString("fa-IR")} مقاله این برچسب را از دست می‌دهند`
      : "";

  return `«${item.name}» حذف می‌شود${lostTag}. این کار قابل بازگشت نیست.`;
}

function DeleteDialog({
  item,
  kind,
  label,
  action,
  onClose,
}: DeleteDialogProps) {
  const { toast } = useToast();

  const [state, formAction, pending] = useActionState(
    async (previous: TaxonomyActionState, formData: FormData) => {
      // ConfirmDialog can only render a `userId` hidden field, so the row id is
      // added here instead of changing the primitive.
      formData.set("id", String(item.id));

      const result = await action(previous, formData);

      if (result.status === "success" && result.message) {
        toast({ title: result.message, variant: "success" });
        onClose();
      }

      return result;
    },
    initialTaxonomyActionState,
  );

  return (
    <ConfirmDialog
      open
      onClose={onClose}
      title={`حذف ${label}`}
      description={deleteDescription(item, kind)}
      confirmLabel="حذف"
      variant="danger"
      action={formAction}
      pending={pending}
      error={state.status === "error" ? state.message : undefined}
    />
  );
}

type TaxonomyRowActionsProps = {
  kind: TaxonomyKind;
  item: TaxonomyItem;
  updateAction: TaxonomyAction;
  deleteAction: TaxonomyAction;
  mergeAction?: TaxonomyAction;
  mergeOptions?: TaxonomyOption[];
  cloudName?: string;
  className?: string;
};

export default function TaxonomyRowActions({
  kind,
  item,
  updateAction,
  deleteAction,
  mergeAction,
  mergeOptions,
  cloudName,
  className,
}: TaxonomyRowActionsProps) {
  const [activeDialog, setActiveDialog] =
    useState<TaxonomyDialogKind | null>(null);

  const canMerge =
    kind === "tag" &&
    mergeAction !== undefined &&
    (mergeOptions?.some((option) => option.id !== item.id) ?? false);

  const label = kindLabels[kind];

  return (
    <div className={cn("inline-flex", className)}>
      <DropdownMenu label={`عملیات ${item.name}`}>
        <DropdownMenuItem onClick={() => setActiveDialog("edit")}>
          ویرایش
        </DropdownMenuItem>

        {canMerge ? (
          <DropdownMenuItem onClick={() => setActiveDialog("merge")}>
            ادغام در برچسب دیگر
          </DropdownMenuItem>
        ) : null}

        <DropdownMenuItem
          variant="danger"
          onClick={() => setActiveDialog("delete")}
        >
          حذف
        </DropdownMenuItem>
      </DropdownMenu>

      {/* Each dialog is mounted only while open, so state resets every time. */}
      {activeDialog === "edit" ? (
        <TaxonomyFormDialog
          title={`ویرایش ${label}`}
          submitLabel="ذخیره"
          action={updateAction}
          kind={kind}
          cloudName={cloudName}
          initialValues={{
            id: item.id,
            name: item.name,
            slug: item.slug,
            description: item.description,
            coverImage: item.coverImage,
            showInFilter: item.showInFilter,
          }}
          showSlugChangeWarning
          onClose={() => setActiveDialog(null)}
        />
      ) : null}

      {activeDialog === "delete" ? (
        <DeleteDialog
          item={item}
          kind={kind}
          label={label}
          action={deleteAction}
          onClose={() => setActiveDialog(null)}
        />
      ) : null}

      {activeDialog === "merge" && mergeAction !== undefined && mergeOptions ? (
        <MergeTagDialog
          item={item}
          options={mergeOptions}
          action={mergeAction}
          onClose={() => setActiveDialog(null)}
        />
      ) : null}
    </div>
  );
}
