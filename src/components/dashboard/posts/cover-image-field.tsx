"use client";

import { useRef, useState, type ChangeEvent } from "react";

import PostHeroImage from "@/src/components/blog/post-hero-image";
import { Button } from "@/src/components/common/Button";
import FormError from "@/src/components/common/form-error";
import { useImageUpload } from "@/src/components/dashboard/posts/use-image-upload";
import ImageIcon from "@/src/components/icons/image-icon";
import { useToast } from "@/src/components/ui/toast";
import {
  IMAGE_ALLOWED_FORMATS,
  IMAGE_ALLOWED_MIME_TYPES,
  IMAGE_MAX_BYTES,
} from "@/src/lib/constants/image-upload.constants";
import type { ImageUploadSignatureAction } from "@/src/lib/types/image-upload.types";
import { buildCoverImageUrl } from "@/src/lib/utils/cloudinary.utils";

const FIELD_LABEL = "تصویر شاخص";
const UPLOAD_TITLE = "بارگذاری تصویر";
const SELECT_LABEL = "انتخاب تصویر";
const CHANGE_LABEL = "تغییر تصویر";
const REMOVE_LABEL = "حذف تصویر";
const UNAVAILABLE_PREVIEW = "پیش‌نمایش تصویر در دسترس نیست.";
const META_LINE = "نسبت ۱۶:۹ | اندازه‌ی پیشنهادی ۱۶۰۰×۹۰۰ پیکسل";
const ACCEPTED_MIME_TYPES = IMAGE_ALLOWED_MIME_TYPES.join(",");
const MAX_MEGABYTES = IMAGE_MAX_BYTES / (1024 * 1024);
const ALLOWED_FORMATS = IMAGE_ALLOWED_FORMATS.map((format) =>
  format.toUpperCase(),
).join("، ");
const UPLOAD_HINT = `فرمت‌های مجاز: ${ALLOWED_FORMATS} | حداکثر حجم: ${MAX_MEGABYTES} مگابایت`;

type CoverImageFieldProps = {
  defaultValue: string | null;
  cloudName: string | undefined;
  error?: string;
  /** Defaults to the post uploader, so the post form keeps its folder. */
  getSignature?: ImageUploadSignatureAction;
};

export default function CoverImageField({
  defaultValue,
  cloudName,
  error,
  getSignature,
}: CoverImageFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  // The raw delivery URL is the value the form submits; every size is built from it later.
  const [coverImage, setCoverImage] = useState<string | null>(defaultValue);

  const { upload, pending } = useImageUpload(getSignature);
  const { toast } = useToast();

  const hasImage = coverImage !== null;
  // PostHeroImage renders nothing for a URL that is not our own, so the preview
  // availability is decided here with the same builder.
  const previewUrl =
    coverImage === null || cloudName === undefined
      ? null
      : buildCoverImageUrl(coverImage, cloudName, "hero");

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
      <span className="flex items-center gap-1 text-body-sm font-medium text-foreground">
        <ImageIcon className="size-4 text-muted-foreground" />
        {FIELD_LABEL}
      </span>

      <input type="hidden" name="coverImage" value={coverImage ?? ""} />

      {hasImage ? (
        <div className="flex flex-col gap-2">
          {previewUrl === null ? (
            <div className="flex aspect-video w-full items-center justify-center rounded-card bg-surface-muted px-4 text-center text-body-sm text-muted-foreground">
              {UNAVAILABLE_PREVIEW}
            </div>
          ) : (
            <PostHeroImage
              coverImage={coverImage}
              cloudName={cloudName}
              alt=""
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <span className="text-body-sm text-muted-foreground">
              {META_LINE}
            </span>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-danger hover:bg-danger-soft hover:text-danger"
                disabled={pending}
                onClick={() => setCoverImage(null)}
              >
                {REMOVE_LABEL}
              </Button>

              <Button
                type="button"
                variant="secondary"
                size="sm"
                loading={pending}
                onClick={() => fileInputRef.current?.click()}
              >
                {CHANGE_LABEL}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 rounded-card border border-dashed border-border bg-surface-muted p-6 text-center">
          <span className="text-body-sm font-semibold text-foreground">
            {UPLOAD_TITLE}
          </span>
          <span className="text-body-sm text-subtle-foreground">
            {UPLOAD_HINT}
          </span>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={pending}
            onClick={() => fileInputRef.current?.click()}
          >
            {SELECT_LABEL}
          </Button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_MIME_TYPES}
        aria-label={FIELD_LABEL}
        className="sr-only"
        onChange={handleFileChange}
      />

      {error ? <FormError>{error}</FormError> : null}
    </div>
  );
}
