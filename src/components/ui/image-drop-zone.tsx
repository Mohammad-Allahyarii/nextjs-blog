"use client";

import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type ReactNode,
  type RefObject,
} from "react";

import ImageIcon from "@/src/components/icons/image-icon";
import { cn } from "@/src/lib/utils/ui.utils";

const DEFAULT_LABEL = "تصویر را اینجا رها کن یا انتخاب کن";

type ImageDropZoneVariant = "avatar" | "cover";

type ImageDropZoneProps = {
  /** Receives the chosen or dropped files; input selection is a single file. */
  onFiles: (files: File[]) => void;
  accept: string;
  disabled?: boolean;
  /** "cover" makes the zone a full width 16:9 box. */
  variant?: ImageDropZoneVariant;
  inputId?: string;
  inputName?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
  ariaLabel?: string;
  ariaInvalid?: boolean;
  ariaDescribedBy?: string;
  label?: string;
  hint?: string;
  /** Preview content replaces the empty icon and text inside the same zone. */
  children?: ReactNode;
};

function isPreview(children: ReactNode): boolean {
  return children !== undefined && children !== null;
}

/**
 * Dashed file drop zone shared by the profile avatar and the post cover.
 * Click, keyboard and drop all report through onFiles; drag enter/leave uses a
 * depth counter so moving over child elements never flickers the state.
 */
export default function ImageDropZone({
  onFiles,
  accept,
  disabled = false,
  variant = "avatar",
  inputId: inputIdProp,
  inputName,
  inputRef,
  ariaLabel,
  ariaInvalid = false,
  ariaDescribedBy,
  label = DEFAULT_LABEL,
  hint,
  children,
}: ImageDropZoneProps) {
  const generatedId = useId();
  const inputId = inputIdProp ?? generatedId;
  const dragDepth = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const hasPreview = isPreview(children);

  function resetDrag() {
    dragDepth.current = 0;
    setIsDragging(false);
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    onFiles(Array.from(event.currentTarget.files ?? []));
  }

  function handleDragEnter(event: DragEvent<HTMLDivElement>) {
    if (disabled) return;
    event.preventDefault();
    dragDepth.current += 1;
    setIsDragging(true);
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    if (disabled) return;
    event.preventDefault();
    if (!isDragging) {
      dragDepth.current = 1;
      setIsDragging(true);
    }
  }

  function handleDragLeave() {
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) {
      setIsDragging(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    resetDrag();
    if (disabled) return;
    onFiles(Array.from(event.dataTransfer?.files ?? []));
  }

  return (
    <>
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDragEnd={resetDrag}
        onDrop={handleDrop}
        className={cn(
          "relative rounded-control border motion-fast",
          !hasPreview && "border-dashed",
          variant === "cover" && "aspect-video w-full",
          isDragging
            ? "border-primary bg-primary-soft"
            : "border-border bg-surface-notebook",
          disabled ? "opacity-50" : "hover:border-border-strong",
          hasPreview && isDragging && "ring-2 ring-primary-soft",
        )}
      >
        <input
          ref={inputRef}
          id={inputId}
          name={inputName}
          type="file"
          accept={accept}
          onChange={handleInputChange}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-invalid={ariaInvalid ? true : undefined}
          aria-describedby={ariaDescribedBy}
          className="peer sr-only"
        />

        {hasPreview ? (
          <label
            htmlFor={inputId}
            className={cn(
              "absolute inset-0 block rounded-control",
              "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary",
              disabled ? "cursor-not-allowed" : "cursor-pointer",
            )}
          >
            <span className="block h-full w-full overflow-hidden rounded-control">
              {children}
            </span>
          </label>
        ) : (
          <label
            htmlFor={inputId}
            className={cn(
              "flex flex-col items-center justify-center gap-2 rounded-control px-4 py-6 text-center",
              "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary",
              variant === "cover" && "absolute inset-0 h-full w-full",
              disabled ? "cursor-not-allowed" : "cursor-pointer",
            )}
          >
            <span className="grid size-11 place-items-center rounded-chip bg-surface text-muted-foreground">
              <ImageIcon className="size-5" />
            </span>
            <span className="text-label-md text-foreground">{label}</span>
          </label>
        )}
      </div>

      {hint !== undefined ? (
        <p className="text-body-sm text-subtle-foreground">{hint}</p>
      ) : null}
    </>
  );
}
