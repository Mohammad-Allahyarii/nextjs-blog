"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";

import FormError from "@/src/components/common/form-error";
import PostContent from "@/src/components/common/post-content";
import MarkdownToolbar from "@/src/components/dashboard/posts/markdown-toolbar";
import { useImageUpload } from "@/src/components/dashboard/posts/use-image-upload";
import Textarea from "@/src/components/ui/textarea";
import { useToast } from "@/src/components/ui/toast";
import { IMAGE_ALLOWED_MIME_TYPES } from "@/src/lib/constants/image-upload.constants";
import type { MarkdownToolbarAction } from "@/src/lib/constants/markdown-toolbar.constants";
import { POST_CONTENT_MAX_LENGTH } from "@/src/lib/constants/post-content.constants";
import {
  insertAtSelection,
  prefixSelectedLines,
  wrapSelection,
  type EditState,
} from "@/src/lib/utils/markdown-editing.utils";
import { cn } from "@/src/lib/utils/ui.utils";

const TEXTAREA_ROWS = 18;
const ACCEPTED_MIME_TYPES = IMAGE_ALLOWED_MIME_TYPES.join(",");
const IMAGE_ALT_PLACEHOLDER = "توضیح تصویر";
const EMPTY_PREVIEW_MESSAGE = "چیزی برای پیش‌نمایش وجود ندارد.";

const TABS = [
  { id: "write", label: "نوشتن" },
  { id: "preview", label: "پیش‌نمایش" },
] as const;

type EditorTab = (typeof TABS)[number]["id"];

type MarkdownEditorProps = {
  name: string;
  defaultValue: string;
  cloudName: string | undefined;
  error?: string;
};

export default function MarkdownEditor({
  name,
  defaultValue,
  cloudName,
  error,
}: MarkdownEditorProps) {
  const baseId = useId();
  const textareaId = `${baseId}-content`;

  const [value, setValue] = useState(defaultValue);
  const [activeTab, setActiveTab] = useState<EditorTab>("write");
  const [restoreVersion, setRestoreVersion] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // The image upload is async, so the value it must edit is read from a ref that
  // every change updates instead of from a stale render closure.
  const valueRef = useRef(defaultValue);
  const restoreRef = useRef<EditState | null>(null);
  const pendingSelectionRef = useRef<{
    selectionStart: number;
    selectionEnd: number;
  } | null>(null);

  const { upload, pending: imagePending } = useImageUpload();
  const { toast } = useToast();

  // The new value reaches the DOM in this commit, so the caret is restored after it.
  useLayoutEffect(() => {
    const target = restoreRef.current;

    if (target === null) {
      return;
    }

    restoreRef.current = null;

    const textarea = textareaRef.current;
    if (textarea === null) {
      return;
    }

    textarea.focus();
    textarea.setSelectionRange(target.selectionStart, target.selectionEnd);
  }, [restoreVersion]);

  function applyEdit(next: EditState) {
    valueRef.current = next.value;
    setValue(next.value);
    restoreRef.current = next;
    setRestoreVersion((version) => version + 1);
  }

  function handleValueChange(event: ChangeEvent<HTMLTextAreaElement>) {
    valueRef.current = event.target.value;
    setValue(event.target.value);
  }

  function handleToolbarAction(action: MarkdownToolbarAction) {
    const textarea = textareaRef.current;

    if (textarea === null) {
      return;
    }

    if (action.kind === "image") {
      pendingSelectionRef.current = {
        selectionStart: textarea.selectionStart,
        selectionEnd: textarea.selectionEnd,
      };
      fileInputRef.current?.click();
      return;
    }

    const current: EditState = {
      value: textarea.value,
      selectionStart: textarea.selectionStart,
      selectionEnd: textarea.selectionEnd,
    };

    applyEdit(
      action.kind === "wrap"
        ? wrapSelection(
            current,
            action.before,
            action.after,
            action.placeholder,
          )
        : prefixSelectedLines(current, action.prefix),
    );
  }

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    // Reset the input so choosing the same file again still fires a change.
    event.target.value = "";

    const selection = pendingSelectionRef.current;
    pendingSelectionRef.current = null;

    if (file === undefined) {
      return;
    }

    const result = await upload(file);

    if (!result.ok) {
      toast({ title: result.message, variant: "danger" });
      return;
    }

    const current = valueRef.current;
    const caret = selection ?? {
      selectionStart: current.length,
      selectionEnd: current.length,
    };

    applyEdit(
      insertAtSelection(
        {
          value: current,
          selectionStart: caret.selectionStart,
          selectionEnd: caret.selectionEnd,
        },
        `\n\n![${IMAGE_ALT_PLACEHOLDER}](${result.url})\n\n`,
      ),
    );
  }

  const isOverLimit = value.length > POST_CONTENT_MAX_LENGTH;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <label
          htmlFor={textareaId}
          className="text-body-sm font-medium text-foreground"
        >
          متن مقاله
        </label>
        <span
          dir="ltr"
          className={cn(
            "text-label",
            isOverLimit ? "text-danger" : "text-muted-foreground",
          )}
        >
          {`${value.length} / ${POST_CONTENT_MAX_LENGTH}`}
        </span>
      </div>

      <div role="tablist" className="flex items-center gap-1 border-b border-border">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`${baseId}-panel-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "-mb-px border-b-2 px-3 py-2 text-body-sm font-medium motion-fast",
                isActive
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${baseId}-panel-write`}
        aria-labelledby={`${baseId}-tab-write`}
        className={cn(
          "flex-col gap-2",
          activeTab === "write" ? "flex" : "hidden",
        )}
      >
        <MarkdownToolbar
          onAction={handleToolbarAction}
          disabled={activeTab !== "write"}
          imagePending={imagePending}
        />

        <Textarea
          ref={textareaRef}
          id={textareaId}
          name={name}
          value={value}
          onChange={handleValueChange}
          dir="auto"
          rows={TEXTAREA_ROWS}
        />
      </div>

      <div
        role="tabpanel"
        id={`${baseId}-panel-preview`}
        aria-labelledby={`${baseId}-tab-preview`}
        className={cn(
          "rounded-control border border-border bg-surface p-card",
          activeTab === "preview" ? "block" : "hidden",
        )}
      >
        {activeTab === "preview" ? (
          value.trim() === "" ? (
            <p className="text-body-sm text-muted-foreground">
              {EMPTY_PREVIEW_MESSAGE}
            </p>
          ) : (
            <PostContent source={value} cloudName={cloudName} />
          )
        ) : null}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_MIME_TYPES}
        aria-label="تصویر"
        className="sr-only"
        onChange={handleImageChange}
      />

      {error ? <FormError>{error}</FormError> : null}
    </div>
  );
}
