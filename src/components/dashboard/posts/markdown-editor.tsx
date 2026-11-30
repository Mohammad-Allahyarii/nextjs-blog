"use client";

import { useId, useMemo, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";

import FormError from "@/src/components/common/form-error";
import { POST_CONTENT_WRAPPER_CLASSES } from "@/src/components/common/post-content";
import { createPostEditorExtensions } from "@/src/components/dashboard/posts/post-editor-extensions";
import RichEditorToolbar from "@/src/components/dashboard/posts/rich-editor-toolbar";
import Skeleton from "@/src/components/ui/skeleton";
import { POST_CONTENT_MAX_LENGTH } from "@/src/lib/constants/post-content.constants";
import { cn } from "@/src/lib/utils/ui.utils";

const LABEL = "متن مقاله";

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
        class: POST_CONTENT_WRAPPER_CLASSES,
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
        "text-label",
        isOverLimit ? "text-danger" : "text-muted-foreground",
      )}
    >
      {`${markdown.length} / ${POST_CONTENT_MAX_LENGTH}`}
    </span>
  );

  return (
    <div className="flex flex-col gap-2">
      <input type="hidden" name={name} value={markdown} />

      <label id={labelId} className="text-body-sm font-medium text-foreground">
        {LABEL}
      </label>

      <RichEditorToolbar editor={editor} trailing={counter} />

      {editor === null ? (
        <Skeleton className="min-h-[480px] w-full rounded-card" />
      ) : (
        <EditorContent
          editor={editor}
          className="w-full [&_.ProseMirror]:min-h-[480px] [&_.ProseMirror]:outline-none"
        />
      )}

      <div className="flex justify-end md:hidden">{counter}</div>

      {error ? <FormError>{error}</FormError> : null}
    </div>
  );
}
