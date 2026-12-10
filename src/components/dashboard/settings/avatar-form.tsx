"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useActionState } from "react";

import {
  confirmAvatarUploadAction,
  getAvatarUploadSignatureAction,
  removeAvatarAction,
} from "@/src/app/dashboard/settings/profile/actions";
import { Button } from "@/src/components/common/Button";
import FormError from "@/src/components/common/form-error";
import Avatar from "@/src/components/ui/avatar";
import {
  AVATAR_ALLOWED_FORMATS,
  AVATAR_ALLOWED_MIME_TYPES,
  AVATAR_INVALID_MESSAGE,
  AVATAR_MAX_BYTES,
  AVATAR_UPLOAD_FAILED_MESSAGE,
  AVATAR_UPLOAD_STALL_MESSAGE,
} from "@/src/lib/constants/avatar.constants";
import { initialAvatarFormState } from "@/src/lib/types/profile-settings.types";
import {
  uploadAvatarWithProgress,
  type AvatarUploadHandle,
  type AvatarUploadProgress,
} from "@/src/lib/utils/avatar-upload";

const MAX_MEGABYTES = AVATAR_MAX_BYTES / (1024 * 1024);
const ACCEPTED_MIME_TYPES = AVATAR_ALLOWED_MIME_TYPES.join(",");
const ALLOWED_FORMATS = AVATAR_ALLOWED_FORMATS.map((format) =>
  format.toUpperCase(),
).join("، ");
const HINT = `فرمت‌های مجاز: ${ALLOWED_FORMATS} | حداکثر حجم: ${MAX_MEGABYTES} مگابایت`;

const PROGRESS_LABEL = "پیشرفت بارگذاری تصویر";
const SAVING_MESSAGE = "تصویر بارگذاری شد، در حال ذخیره…";
const CANCELED_MESSAGE = "بارگذاری لغو شد.";

/** Size of one step of the progress text: kilobytes under 1 MB, else megabytes. */
function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} مگابایت`;
  }

  return `${Math.max(1, Math.round(bytes / 1024))} کیلوبایت`;
}

// "Preparing" covers the signature request, "saving" the confirm request: the
// file itself is only sent during "uploading".
type Phase = "idle" | "preparing" | "uploading" | "saving";

type AvatarFormProps = {
  initialImage: string | null;
  displayName: string;
};

export default function AvatarForm({
  initialImage,
  displayName,
}: AvatarFormProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<AvatarUploadHandle | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [savedImage, setSavedImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState<AvatarUploadProgress | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const busy = phase !== "idle";

  const [removeState, removeAction, removePending] = useActionState(
    removeAvatarAction,
    initialAvatarFormState,
  );

  // The preview owns a blob URL, so it must be released when it changes.
  useEffect(() => {
    if (previewUrl === null) return;

    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  // A running upload must stop when the card goes away.
  useEffect(() => {
    return () => uploadRef.current?.cancel();
  }, []);

  const shownImage = previewUrl ?? savedImage ?? initialImage;
  const percent =
    progress !== null && progress.total > 0
      ? Math.min(100, Math.round((progress.loaded / progress.total) * 100))
      : 0;

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    setClientError(null);
    setUploadError(null);
    setNotice(null);
    setProgress(null);

    if (file === undefined) {
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }

    // A fast check only: the server checks the real asset after the upload.
    const allowedType = (
      AVATAR_ALLOWED_MIME_TYPES as readonly string[]
    ).includes(file.type);

    if (!allowedType || file.size > AVATAR_MAX_BYTES) {
      event.currentTarget.value = "";
      setSelectedFile(null);
      setPreviewUrl(null);
      setClientError(AVATAR_INVALID_MESSAGE);
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function startUpload(file: File) {
    setClientError(null);
    setUploadError(null);
    setNotice(null);
    setProgress(null);
    setPhase("preparing");

    try {
      const signed = await getAvatarUploadSignatureAction();
      if (signed.status !== "success") {
        setPhase("idle");
        setUploadError(signed.message);
        return;
      }

      setPhase("uploading");
      const handle = uploadAvatarWithProgress(
        file,
        signed.signature,
        setProgress,
      );
      uploadRef.current = handle;

      const outcome = await handle.promise;
      uploadRef.current = null;

      if (!outcome.ok) {
        setPhase("idle");
        setProgress(null);

        if (outcome.reason === "canceled") {
          setNotice(CANCELED_MESSAGE);
          return;
        }

        setUploadError(
          outcome.reason === "stall"
            ? AVATAR_UPLOAD_STALL_MESSAGE
            : AVATAR_UPLOAD_FAILED_MESSAGE,
        );
        return;
      }

      setPhase("saving");
      const result = await confirmAvatarUploadAction();
      setPhase("idle");
      setProgress(null);

      if (result.status !== "success") {
        setUploadError(result.message ?? AVATAR_UPLOAD_FAILED_MESSAGE);
        return;
      }

      setNotice(result.message ?? null);
      setSavedImage(result.image ?? null);
      setSelectedFile(null);
      setPreviewUrl(null);
      if (inputRef.current !== null) inputRef.current.value = "";
    } catch (error) {
      // The browser only knows that the call broke: the message stays generic.
      console.error(
        "[profile] avatar upload failed",
        error instanceof Error ? error.message : "unknown",
      );
      setPhase("idle");
      setProgress(null);
      setUploadError(AVATAR_UPLOAD_FAILED_MESSAGE);
    }
  }

  function handleStart() {
    if (selectedFile === null || busy) return;
    void startUpload(selectedFile);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col items-start gap-2">
        <Avatar
          name={displayName}
          src={shownImage}
          size="lg"
          className="size-20 min-h-20 min-w-20 text-headline-md"
        />
        {previewUrl !== null ? (
          <span className="text-body-sm text-muted-foreground">
            پیش‌نمایش تصویر جدید
          </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-3">
        <label
          htmlFor="avatar-file"
          className="text-body-sm font-medium text-foreground"
        >
          انتخاب تصویر
        </label>
        <input
          ref={inputRef}
          id="avatar-file"
          name="avatar"
          type="file"
          accept={ACCEPTED_MIME_TYPES}
          onChange={handleFileChange}
          disabled={busy}
          className="w-full rounded-control border border-border bg-surface p-2 text-body-sm text-muted-foreground motion-fast focus-ring-soft disabled:opacity-50 file:me-3 file:rounded-control file:border-0 file:bg-surface-muted file:px-3 file:py-1.5 file:text-body-sm file:text-foreground"
        />
        <p className="text-body-sm text-subtle-foreground">{HINT}</p>

        {phase === "uploading" && progress !== null ? (
          <div className="flex flex-col gap-2">
            <div
              role="progressbar"
              aria-label={PROGRESS_LABEL}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              className="h-2 w-full overflow-hidden rounded-full bg-surface-muted"
            >
              <div
                className="h-full bg-primary motion-fast"
                style={{ width: `${percent}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-body-sm text-muted-foreground">
                {percent}% | {formatSize(progress.loaded)} از{" "}
                {formatSize(progress.total)}
              </p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => uploadRef.current?.cancel()}
              >
                لغو بارگذاری
              </Button>
            </div>
          </div>
        ) : null}

        <div aria-live="polite" className="flex flex-col gap-1">
          {clientError !== null ? <FormError>{clientError}</FormError> : null}
          {uploadError !== null ? <FormError>{uploadError}</FormError> : null}
          {phase === "preparing" ? (
            <p className="text-body-sm text-muted-foreground">
              در حال آماده‌سازی…
            </p>
          ) : null}
          {phase === "saving" ? (
            <p className="text-body-sm text-muted-foreground">
              {SAVING_MESSAGE}
            </p>
          ) : null}
          {notice !== null ? (
            <p className="text-body-sm font-medium text-success">{notice}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="md"
            loading={busy}
            disabled={selectedFile === null || busy || previewUrl === null}
            onClick={handleStart}
          >
            ذخیره‌ی تصویر
          </Button>
          {shownImage !== null ? (
            <form action={removeAction} className="flex flex-col gap-3">
              <div aria-live="polite">
                {removeState.status === "error" ? (
                  <FormError>{removeState.message}</FormError>
                ) : null}
                {removeState.status === "success" ? (
                  <p className="text-body-sm font-medium text-success">
                    {removeState.message}
                  </p>
                ) : null}
              </div>

              <div>
                <Button
                  type="submit"
                  variant="ghost"
                  size="md"
                  className="text-danger hover:bg-danger-soft hover:text-danger"
                  loading={removePending}
                  disabled={busy}
                >
                  حذف تصویر
                </Button>
              </div>
            </form>
          ) : null}
          {uploadError !== null && selectedFile !== null && !busy ? (
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={handleStart}
            >
              تلاش دوباره
            </Button>
          ) : null}
        </div>
      </div>

      {/* {shownImage !== null ? (
        <form action={removeAction} className="flex flex-col gap-3">
          <div aria-live="polite">
            {removeState.status === "error" ? (
              <FormError>{removeState.message}</FormError>
            ) : null}
            {removeState.status === "success" ? (
              <p className="text-body-sm font-medium text-success">
                {removeState.message}
              </p>
            ) : null}
          </div>

          <div>
            <Button
              type="submit"
              variant="ghost"
              size="md"
              className="text-danger hover:bg-danger-soft hover:text-danger"
              loading={removePending}
              disabled={busy}
            >
              حذف تصویر
            </Button>
          </div>
        </form>
      ) : null} */}
    </div>
  );
}
