"use client";

import { useEffect, useId, useRef, useState } from "react";

import PostHeroImage from "@/src/components/blog/post-hero-image";
import { Button } from "@/src/components/common/Button";
import FormError from "@/src/components/common/form-error";
import { useImageUpload } from "@/src/components/dashboard/posts/use-image-upload";
import ImageIcon from "@/src/components/icons/image-icon";
import Badge from "@/src/components/ui/badge";
import ImageDropZone from "@/src/components/ui/image-drop-zone";
import { useToast } from "@/src/components/ui/toast";
import {
  IMAGE_ALLOWED_FORMATS,
  IMAGE_ALLOWED_MIME_TYPES,
  IMAGE_MAX_BYTES,
} from "@/src/lib/constants/image-upload.constants";
import type { ImageUploadSignatureAction } from "@/src/lib/types/image-upload.types";
import { buildCoverImageUrl } from "@/src/lib/utils/cloudinary.utils";

const FIELD_LABEL = "تصویر جلد";
const CHANGE_LABEL = "تغییر تصویر";
const REMOVE_LABEL = "حذف تصویر";
const UPLOADING_LABEL = "در حال بارگذاری";
const UPLOADING_STATUS = "در حال بارگذاری تصویر جلد…";
const COVER_UPLOADED_MESSAGE = "تصویر جلد بارگذاری شد.";
const MULTIPLE_FILES_MESSAGE = "فقط یک تصویر را می‌توانید رها کنید.";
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
  /** Lets the form postpone autosave while an upload is in progress. */
  onUploadingChange?: (uploading: boolean) => void;
};

export default function CoverImageField({
  defaultValue,
  cloudName,
  error,
  getSignature,
  onUploadingChange,
}: CoverImageFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const errorId = useId();
  // The raw delivery URL is the value the form submits; every size is built from it later.
  const [coverImage, setCoverImage] = useState<string | null>(defaultValue);
  const [localError, setLocalError] = useState<string | undefined>(undefined);
  const [statusMessage, setStatusMessage] = useState("");

  const { upload, pending } = useImageUpload(getSignature);
  const { toast } = useToast();

  useEffect(() => {
    onUploadingChange?.(pending);
  }, [onUploadingChange, pending]);

  useEffect(() => {
    return () => onUploadingChange?.(false);
  }, [onUploadingChange]);

  const hasImage = coverImage !== null;
  const shownError = localError ?? error;
  // PostHeroImage renders nothing for a URL that is not our own, so the preview
  // availability is decided here with the same builder.
  const previewUrl =
    coverImage === null || cloudName === undefined
      ? null
      : buildCoverImageUrl(coverImage, cloudName, "hero");

  function showUploadError(message: string) {
    setLocalError(message);
    setStatusMessage(message);
    toast({ title: message, variant: "danger" });
  }

  async function handleFiles(files: File[]) {
    // Reset the input so choosing the same file again still fires a change.
    if (fileInputRef.current !== null) {
      fileInputRef.current.value = "";
    }

    if (files.length > 1) {
      showUploadError(MULTIPLE_FILES_MESSAGE);
      return;
    }

    const file = files[0];
    if (file === undefined) {
      return;
    }

    setLocalError(undefined);
    setStatusMessage("");

    const result = await upload(file);

    if (!result.ok) {
      showUploadError(result.message);
      return;
    }

    setCoverImage(result.url);
    setStatusMessage(COVER_UPLOADED_MESSAGE);
  }

  function handleRemove() {
    setCoverImage(null);
    setLocalError(undefined);
    setStatusMessage("");
  }

  const dropZoneProps = {
    variant: "cover" as const,
    inputRef: fileInputRef,
    inputId,
    accept: ACCEPTED_MIME_TYPES,
    ariaLabel: FIELD_LABEL,
    disabled: pending,
    ariaInvalid: shownError !== undefined,
    ariaDescribedBy: shownError !== undefined ? errorId : undefined,
    onFiles: handleFiles,
  };

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-title-md text-foreground">
          <ImageIcon className="size-4 shrink-0 text-muted-foreground" />
          {FIELD_LABEL}
        </span>
        {pending ? <Badge variant="info">{UPLOADING_LABEL}</Badge> : null}
      </div>

      <input type="hidden" name="coverImage" value={coverImage ?? ""} />

      {hasImage ? (
        <div className="flex min-w-0 flex-col gap-2">
          <ImageDropZone {...dropZoneProps}>
            {previewUrl === null ? (
              <div className="flex h-full w-full items-center justify-center rounded-control border border-border bg-surface-muted px-4 text-center text-body-sm text-muted-foreground">
                {UNAVAILABLE_PREVIEW}
              </div>
            ) : (
              <PostHeroImage
                coverImage={coverImage}
                cloudName={cloudName}
                alt=""
              />
            )}
          </ImageDropZone>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-body-sm text-subtle-foreground">
              {META_LINE}
            </span>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-danger hover:bg-danger-soft hover:text-danger"
                disabled={pending}
                onClick={handleRemove}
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
        <ImageDropZone {...dropZoneProps} hint={UPLOAD_HINT} />
      )}

      <div role="status" aria-live="polite" className="sr-only">
        {pending ? UPLOADING_STATUS : statusMessage}
      </div>

      {shownError !== undefined ? (
        <FormError id={errorId}>{shownError}</FormError>
      ) : null}
    </div>
  );
}
