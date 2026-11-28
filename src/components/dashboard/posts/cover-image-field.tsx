"use client";

import { useId, useRef, useState, type ChangeEvent } from "react";

import { Button } from "@/src/components/common/Button";
import FormError from "@/src/components/common/form-error";
import PostCoverThumb from "@/src/components/dashboard/posts/post-cover-thumb";
import { useImageUpload } from "@/src/components/dashboard/posts/use-image-upload";
import { useToast } from "@/src/components/ui/toast";
import { IMAGE_ALLOWED_MIME_TYPES } from "@/src/lib/constants/image-upload.constants";

const FIELD_LABEL = "تصویر شاخص";
const SELECT_LABEL = "انتخاب تصویر";
const CHANGE_LABEL = "تغییر تصویر";
const REMOVE_LABEL = "حذف تصویر";
const ACCEPTED_MIME_TYPES = IMAGE_ALLOWED_MIME_TYPES.join(",");

type CoverImageFieldProps = {
  defaultValue: string | null;
  cloudName: string | undefined;
  error?: string;
};

export default function CoverImageField({
  defaultValue,
  cloudName,
  error,
}: CoverImageFieldProps) {
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  // The raw delivery URL is the value the form submits; every size is built from it later.
  const [coverImage, setCoverImage] = useState<string | null>(defaultValue);

  const { upload, pending } = useImageUpload();
  const { toast } = useToast();

  const hasImage = coverImage !== null;

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    // Reset the input so choosing the same file again still fires a change.
    event.target.value = "";

    if (file === undefined) {
      return;
    }

    const result = await upload(file);

    if (!result.ok) {
      toast({ title: result.message, variant: "danger" });
      return;
    }

    setCoverImage(result.url);
  }

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={fileInputId}
        className="text-body-sm font-medium text-foreground"
      >
        {FIELD_LABEL}
      </label>

      <input type="hidden" name="coverImage" value={coverImage ?? ""} />

      <div className="flex items-start gap-3">
        <PostCoverThumb coverImage={coverImage} cloudName={cloudName} />

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={pending}
            onClick={() => fileInputRef.current?.click()}
          >
            {hasImage ? CHANGE_LABEL : SELECT_LABEL}
          </Button>

          {hasImage ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={pending}
              onClick={() => setCoverImage(null)}
            >
              {REMOVE_LABEL}
            </Button>
          ) : null}
        </div>
      </div>

      <input
        ref={fileInputRef}
        id={fileInputId}
        type="file"
        accept={ACCEPTED_MIME_TYPES}
        className="sr-only"
        onChange={handleFileChange}
      />

      {error ? <FormError>{error}</FormError> : null}
    </div>
  );
}
