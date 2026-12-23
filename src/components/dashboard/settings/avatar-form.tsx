"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { useActionState } from "react";
import { m, useReducedMotion } from "motion/react";

import {
  confirmAvatarUploadAction,
  getAvatarUploadSignatureAction,
  removeAvatarAction,
} from "@/src/app/dashboard/settings/profile/actions";
import { Button } from "@/src/components/common/Button";
import ImageIcon from "@/src/components/icons/image-icon";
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
import { toPersianDigits } from "@/src/lib/utils/digits.utils";
import { cn } from "@/src/lib/utils/ui.utils";

const MAX_MEGABYTES = AVATAR_MAX_BYTES / (1024 * 1024);
const ACCEPTED_MIME_TYPES = AVATAR_ALLOWED_MIME_TYPES.join(",");
const ALLOWED_FORMATS = AVATAR_ALLOWED_FORMATS.map((format) =>
  format.toUpperCase(),
).join("، ");
const HINT = `فرمت‌های مجاز: ${ALLOWED_FORMATS} | حداکثر حجم: ${toPersianDigits(String(MAX_MEGABYTES))} مگابایت`;

const PROGRESS_LABEL = "پیشرفت بارگذاری تصویر";
const SAVING_MESSAGE = "تصویر بارگذاری شد، در حال ذخیره…";
const CANCELED_MESSAGE = "بارگذاری لغو شد.";

// The ring around the avatar uses a 48-unit view box; the stroke sits inside it.
const RING_RADIUS = 21;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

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
  /** Lets the identity card show the selected file before the upload starts. */
  onPreviewChange?: (url: string | null) => void;
  /** Lets the identity card follow the saved image after upload or remove. */
  onImageChange?: (image: string | null) => void;
};

export default function AvatarForm({
  initialImage,
  displayName,
  onPreviewChange,
  onImageChange,
}: AvatarFormProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<AvatarUploadHandle | null>(null);
  const { toast } = useToast();
  const reduceMotion = useReducedMotion();

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [savedImage, setSavedImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState<AvatarUploadProgress | null>(null);
  const [status, setStatus] = useState<AvatarStatus>(null);
  const [isDragging, setIsDragging] = useState(false);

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
        setSavedImage(null);
        onImageChange?.(null);
        showSuccess(result.message);
      } else if (result.status === "error" && result.message) {
        setStatus({ kind: "error", message: result.message });
      }

      return result;
    },
    initialAvatarFormState,
  );

  // The preview owns a blob URL (allowed by the CSP img-src), so it must be
  // released when it changes.
  useEffect(() => {
    if (previewUrl === null) return;

    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  // A running upload must stop when the card goes away.
  useEffect(() => {
    return () => uploadRef.current?.cancel();
  }, []);

  const shownImage = previewUrl ?? savedImage ?? initialImage;
  const hasSavedImage = (savedImage ?? initialImage) !== null;
  const uploading = phase === "uploading" && progress !== null;
  const percent =
    progress !== null && progress.total > 0
      ? Math.min(100, Math.round((progress.loaded / progress.total) * 100))
      : 0;
  const ringOffset = RING_CIRCUMFERENCE * (1 - percent / 100);

  /** Validates one file and prepares its preview. Shared by input and drop. */
  function acceptFile(file: File | undefined) {
    setStatus(null);
    setProgress(null);

    if (file === undefined) {
      setSelectedFile(null);
      setPreviewUrl(null);
      onPreviewChange?.(null);
      return;
    }

    // A fast check only: the server checks the real asset after the upload.
    const allowedType = (
      AVATAR_ALLOWED_MIME_TYPES as readonly string[]
    ).includes(file.type);

    if (!allowedType || file.size > AVATAR_MAX_BYTES) {
      if (inputRef.current !== null) inputRef.current.value = "";
      setSelectedFile(null);
      setPreviewUrl(null);
      onPreviewChange?.(null);
      setStatus({ kind: "error", message: AVATAR_INVALID_MESSAGE });
      return;
    }

    const url = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(url);
    onPreviewChange?.(url);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    acceptFile(event.currentTarget.files?.[0]);
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    if (busy) return;
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    setIsDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (busy) return;
    acceptFile(event.dataTransfer?.files?.[0]);
  }

  /** Drops the selected file and returns to the empty state. */
  function handleCancel() {
    if (busy) return;
    setSelectedFile(null);
    setPreviewUrl(null);
    setProgress(null);
    setStatus(null);
    onPreviewChange?.(null);
    if (inputRef.current !== null) inputRef.current.value = "";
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
      onImageChange?.(result.image ?? null);
      setSelectedFile(null);
      setPreviewUrl(null);
      onPreviewChange?.(null);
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
    <div className="flex min-w-0 flex-col gap-4">
      {selectedFile !== null && previewUrl !== null ? (
        <>
          <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
            {uploading ? (
              <div
                role="progressbar"
                aria-label={PROGRESS_LABEL}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                aria-valuetext={`${toPersianDigits(String(percent))} درصد`}
                className="relative inline-grid size-24 shrink-0 place-items-center"
              >
                <svg
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                  className="absolute inset-0 size-full -rotate-90"
                >
                  <circle
                    cx="24"
                    cy="24"
                    r={RING_RADIUS}
                    fill="none"
                    strokeWidth="3"
                    className="stroke-border"
                  />
                  <m.circle
                    cx="24"
                    cy="24"
                    r={RING_RADIUS}
                    fill="none"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className="stroke-primary"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    initial={false}
                    animate={{ strokeDashoffset: ringOffset }}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { duration: 0.25, ease: "easeOut" }
                    }
                  />
                </svg>
                <Avatar
                  name={displayName}
                  src={shownImage}
                  size="lg"
                  className="size-20 min-h-20 min-w-20 text-headline-md"
                />
              </div>
            ) : (
              <Avatar
                name={displayName}
                src={shownImage}
                size="lg"
                className="size-24 min-h-24 min-w-24 text-headline-md"
              />
            )}

            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p
                dir="auto"
                title={selectedFile.name}
                className="truncate text-label-md text-foreground"
              >
                {selectedFile.name}
              </p>
              <p className="text-body-sm text-subtle-foreground tabular-nums">
                {toPersianDigits(formatSize(selectedFile.size))}
              </p>

              {/* Phase feedback belongs to the progress, not to the status region. */}
              {phase === "preparing" ? (
                <p
                  className="text-body-sm text-muted-foreground"
                  aria-live="polite"
                >
                  در حال آماده‌سازی…
                </p>
              ) : null}
              {phase === "saving" ? (
                <p
                  className="text-body-sm text-muted-foreground"
                  aria-live="polite"
                >
                  {SAVING_MESSAGE}
                </p>
              ) : null}
              {uploading && progress !== null ? (
                <p
                  className="text-body-sm text-muted-foreground tabular-nums"
                  aria-live="polite"
                >
                  {toPersianDigits(String(percent))}% |{" "}
                  {toPersianDigits(formatSize(progress.loaded))} از{" "}
                  {toPersianDigits(formatSize(progress.total))}
                </p>
              ) : null}
            </div>
          </div>

          <m.div
            initial={reduceMotion ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 0.2, ease: "easeOut" }
            }
            className="flex flex-wrap items-center gap-2 border-t border-rule-line pt-4"
          >
            <Button
              type="button"
              variant="secondary"
              size="md"
              loading={busy}
              disabled={busy}
              onClick={handleStart}
            >
              ذخیره‌ی تصویر
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="md"
              disabled={busy}
              onClick={handleCancel}
            >
              انصراف
            </Button>
            {uploading ? (
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={() => uploadRef.current?.cancel()}
              >
                لغو بارگذاری
              </Button>
            ) : null}
            {status?.kind === "error" && !busy ? (
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleStart}
              >
                تلاش دوباره
              </Button>
            ) : null}
          </m.div>
        </>
      ) : (
        <div className="flex min-w-0 flex-col gap-3">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              "relative rounded-control border border-dashed motion-fast",
              isDragging
                ? "border-primary bg-primary-soft"
                : "border-border bg-surface-notebook",
              busy ? "opacity-50" : "hover:border-border-strong",
            )}
          >
            <input
              ref={inputRef}
              id="avatar-file"
              name="avatar"
              type="file"
              accept={ACCEPTED_MIME_TYPES}
              onChange={handleFileChange}
              disabled={busy}
              className="peer sr-only"
            />
            <label
              htmlFor="avatar-file"
              className={cn(
                "flex flex-col items-center justify-center gap-2 rounded-control px-4 py-6 text-center",
                busy ? "cursor-not-allowed" : "cursor-pointer",
                "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary",
              )}
            >
              <span className="grid size-11 place-items-center rounded-chip bg-surface text-muted-foreground">
                <ImageIcon className="size-5" />
              </span>
              <span className="text-label-md text-foreground">
                تصویر را اینجا رها کن یا انتخاب کن
              </span>
            </label>
          </div>
          <p className="text-body-sm text-subtle-foreground">{HINT}</p>

          {hasSavedImage ? (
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
        </div>
      )}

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
  );
}
