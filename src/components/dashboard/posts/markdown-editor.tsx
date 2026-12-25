"use client";

import { useId, useMemo, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";

import FormError from "@/src/components/common/form-error";
import { POST_EDITOR_CONTENT_CLASSES } from "@/src/components/common/post-content";
import { createPostEditorExtensions } from "@/src/components/dashboard/posts/post-editor-extensions";
import RichEditorToolbar from "@/src/components/dashboard/posts/rich-editor-toolbar";
import Skeleton from "@/src/components/ui/skeleton";
import { POST_CONTENT_MAX_LENGTH } from "@/src/lib/constants/post-content.constants";
import { cn } from "@/src/lib/utils/ui.utils";

const LABEL = "متن مقاله";
const EDITOR_CONTENT_CLASSES = cn(
  POST_EDITOR_CONTENT_CLASSES,
  "min-h-96 outline-none md:min-h-120",
);

type MarkdownEditorProps = {
  name: string;
  defaultValue: string;
  cloudName: string | undefined;
  error?: string;
  onUploadingChange?: (uploading: boolean) => void;
};

export default function MarkdownEditor({
  name,
  defaultValue,
  cloudName,
  error,
  onUploadingChange,
}: MarkdownEditorProps) {
  const labelId = useId();
  const [markdown, setMarkdown] = useState(defaultValue);

  const extensions = useMemo(
    () => createPostEditorExtensions(cloudName),
    [cloudName],
  );

  const editor = useEditor({
    immediatelyRender: false,
    extensions,
    content: defaultValue,
    contentType: "markdown",
    editorProps: {
      attributes: {
        class: EDITOR_CONTENT_CLASSES,
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": labelId,
      },
    },
    onUpdate: ({ editor: current }) => {
      setMarkdown(current.getMarkdown());
    },
  });

  const isOverLimit = markdown.length > POST_CONTENT_MAX_LENGTH;

  const counter = (
    <span
      dir="ltr"
      className={cn(
        "text-label-sm tabular-nums",
        isOverLimit ? "text-danger" : "text-subtle-foreground",
      )}
    >
      {`${markdown.length} / ${POST_CONTENT_MAX_LENGTH}`}
    </span>
  );

  return (
    <div className="flex min-w-0 flex-col">
      <input type="hidden" name={name} value={markdown} />

      <label id={labelId} className="sr-only">
        {LABEL}
      </label>

      <RichEditorToolbar
        editor={editor}
        trailing={counter}
        onUploadingChange={onUploadingChange}
      />

      <div className="min-w-0 bg-surface p-4 md:p-featured">
        {editor === null ? (
          <Skeleton className="min-h-96 w-full rounded-card md:min-h-120" />
        ) : (
          <EditorContent editor={editor} className="w-full min-w-0" />
        )}
      </div>

      <div className="flex justify-end px-4 pb-3 md:hidden">{counter}</div>

      {error ? (
        <div className="px-4 pb-4 md:px-featured">
          <FormError>{error}</FormError>
        </div>
      ) : null}
    </div>
  );
}
