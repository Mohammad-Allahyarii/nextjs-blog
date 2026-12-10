"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useActionState } from "react";

import {
  confirmAvatarUploadAction,
  getAvatarUploadSignatureAction,
  removeAvatarAction,
} from "@/src/app/dashboard/settings/profile/actions";
import { Button } from "@/src/components/common/Button";
import Avatar from "@/src/components/ui/avatar";
import { useToast } from "@/src/components/ui/toast";
import {
  AVATAR_ALLOWED_FORMATS,
  AVATAR_ALLOWED_MIME_TYPES,
  AVATAR_INVALID_MESSAGE,
  AVATAR_MAX_BYTES,
  AVATAR_SAVED_MESSAGE,
  AVATAR_UPLOAD_FAILED_MESSAGE,
  AVATAR_UPLOAD_STALL_MESSAGE,
} from "@/src/lib/constants/avatar.constants";
import {
  initialAvatarFormState,
  type AvatarFormState,
} from "@/src/lib/types/profile-settings.types";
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

type AvatarStatusKind = "success" | "error" | "info";

/** One message for the whole card: a new message replaces the old one. */
type AvatarStatus = { kind: AvatarStatusKind; message: string } | null;

const STATUS_CLASSES: Record<AvatarStatusKind, string> = {
  success: "bg-success-soft text-success",
  error: "bg-danger-soft text-danger",
  info: "bg-surface-muted text-muted-foreground",
};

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
  const { toast } = useToast();

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [savedImage, setSavedImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState<AvatarUploadProgress | null>(null);
  const [status, setStatus] = useState<AvatarStatus>(null);

  const busy = phase !== "idle";

  // The success toast lives here and nowhere else, so one success can never
  // show up twice.
  function showSuccess(message: string): void {
    setStatus({ kind: "success", message });
    toast({ title: message, variant: "success" });
  }

  // The state of the remove action is read here, not in the form, so both
  // flows report into the same status.
  const [, removeAction, removePending] = useActionState(
    async (): Promise<AvatarFormState> => {
      setStatus(null);
      const result = await removeAvatarAction();

      if (result.status === "success" && result.message) {
        showSuccess(result.message);
      } else if (result.status === "error" && result.message) {
        setStatus({ kind: "error", message: result.message });
      }

      return result;
    },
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
    setStatus(null);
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
      setStatus({ kind: "error", message: AVATAR_INVALID_MESSAGE });
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function startUpload(file: File) {
    setStatus(null);
    setProgress(null);
    setPhase("preparing");

    try {
      const signed = await getAvatarUploadSignatureAction();
      if (signed.status !== "success") {
        setPhase("idle");
        setStatus({ kind: "error", message: signed.message });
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
          setStatus({ kind: "info", message: CANCELED_MESSAGE });
          return;
        }

        setStatus({
          kind: "error",
          message:
            outcome.reason === "stall"
              ? AVATAR_UPLOAD_STALL_MESSAGE
              : AVATAR_UPLOAD_FAILED_MESSAGE,
        });
        return;
      }

      setPhase("saving");
      const result = await confirmAvatarUploadAction();
      setPhase("idle");
      setProgress(null);

      if (result.status !== "success") {
        setStatus({
          kind: "error",
          message: result.message ?? AVATAR_UPLOAD_FAILED_MESSAGE,
        });
        return;
      }

      showSuccess(result.message ?? AVATAR_SAVED_MESSAGE);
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
      setStatus({ kind: "error", message: AVATAR_UPLOAD_FAILED_MESSAGE });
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

        {/* Phase feedback belongs to the progress, not to the status region. */}
        {phase === "preparing" ? (
          <p className="text-body-sm text-muted-foreground">
            در حال آماده‌سازی…
          </p>
        ) : null}
        {phase === "saving" ? (
          <p className="text-body-sm text-muted-foreground">{SAVING_MESSAGE}</p>
        ) : null}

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
            <form action={removeAction}>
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
            </form>
          ) : null}
          {status?.kind === "error" && selectedFile !== null && !busy ? (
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

        {/* Always mounted, so a screen reader hears every change. */}
        <div role="status" aria-live="polite">
          {status !== null ? (
            <p
              className={`rounded-control px-3 py-2 text-body-sm ${STATUS_CLASSES[status.kind]}`}
            >
              {status.message}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
