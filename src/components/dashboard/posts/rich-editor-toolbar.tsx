"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import { useEditorState, type Editor } from "@tiptap/react";

import { Button } from "@/src/components/common/Button";
import Input from "@/src/components/common/input";
import { useImageUpload } from "@/src/components/dashboard/posts/use-image-upload";
import BoldIcon from "@/src/components/icons/bold-icon";
import BulletListIcon from "@/src/components/icons/bullet-list-icon";
import CodeIcon from "@/src/components/icons/code-icon";
import HeadingIcon from "@/src/components/icons/heading-icon";
import ImageIcon from "@/src/components/icons/image-icon";
import LinkIcon from "@/src/components/icons/link-icon";
import OrderedListIcon from "@/src/components/icons/ordered-list-icon";
import QuoteIcon from "@/src/components/icons/quote-icon";
import Dialog from "@/src/components/ui/dialog";
import { useToast } from "@/src/components/ui/toast";
import { IMAGE_ALLOWED_MIME_TYPES } from "@/src/lib/constants/image-upload.constants";
import {
  EDITOR_LINK_ERROR_MESSAGE,
  editorLinkSchema,
} from "@/src/lib/utils/editor-link.utils";

const TOOLBAR_LABEL = "ابزار قالب‌بندی";
const LINK_DIALOG_TITLE = "افزودن پیوند";
const LINK_FIELD_LABEL = "آدرس پیوند";
const LINK_FIELD_PLACEHOLDER = "https://";
const IMAGE_LABEL = "تصویر";
const IMAGE_ALT_TEXT = "توضیح تصویر";
const ACCEPTED_MIME_TYPES = IMAGE_ALLOWED_MIME_TYPES.join(",");

type ToolbarState = {
  isBold: boolean;
  headingLevel: number;
  isBulletList: boolean;
  isOrderedList: boolean;
  isBlockquote: boolean;
  isCode: boolean;
  isLink: boolean;
  linkHref: string;
};

const EMPTY_TOOLBAR_STATE: ToolbarState = {
  isBold: false,
  headingLevel: 0,
  isBulletList: false,
  isOrderedList: false,
  isBlockquote: false,
  isCode: false,
  isLink: false,
  linkHref: "",
};

type ToolbarButtonProps = {
  label: string;
  disabled: boolean;
  active?: boolean;
  loading?: boolean;
  onClick: () => void;
  children: ReactNode;
};

function ToolbarButton({
  label,
  disabled,
  active,
  loading = false,
  onClick,
  children,
}: ToolbarButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      loading={loading}
      onClick={onClick}
      className="size-11 shrink-0 gap-0.5 aria-pressed:bg-surface-muted aria-pressed:text-foreground md:size-9"
    >
      {children}
    </Button>
  );
}

type RichEditorToolbarProps = {
  editor: Editor | null;
  trailing?: ReactNode;
  /** Lets the form postpone autosave while a body image is uploading. */
  onUploadingChange?: (uploading: boolean) => void;
};

export default function RichEditorToolbar({
  editor,
  trailing,
  onUploadingChange,
}: RichEditorToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false);
  const [linkValue, setLinkValue] = useState("");
  const [linkError, setLinkError] = useState<string | undefined>(undefined);
  const [linkWasActive, setLinkWasActive] = useState(false);

  const { upload, pending } = useImageUpload();
  const { toast } = useToast();

  useEffect(() => {
    onUploadingChange?.(pending);
  }, [onUploadingChange, pending]);

  useEffect(() => {
    return () => onUploadingChange?.(false);
  }, [onUploadingChange]);

  // The selector returns null while there is no editor, so the empty state is
  // the fallback the toolbar renders before mounting.
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      if (current === null) {
        return EMPTY_TOOLBAR_STATE;
      }

      const isLink = current.isActive("link");

      return {
        isBold: current.isActive("bold"),
        headingLevel: Number(current.getAttributes("heading").level ?? 0),
        isBulletList: current.isActive("bulletList"),
        isOrderedList: current.isActive("orderedList"),
        isBlockquote: current.isActive("blockquote"),
        isCode: current.isActive("code"),
        isLink,
        linkHref: isLink
          ? String(current.getAttributes("link").href ?? "")
          : "",
      };
    },
  }) ?? EMPTY_TOOLBAR_STATE;

  const disabled = editor === null;

  function openLinkDialog() {
    setLinkValue(state.linkHref);
    setLinkWasActive(state.isLink);
    setLinkError(undefined);
    setIsLinkDialogOpen(true);
  }

  function closeLinkDialog() {
    setIsLinkDialogOpen(false);
    setLinkError(undefined);
  }

  function handleLinkSubmit() {
    if (editor === null) {
      return;
    }

    const parsed = editorLinkSchema.safeParse(linkValue);

    if (!parsed.success) {
      setLinkError(EDITOR_LINK_ERROR_MESSAGE);
      return;
    }

    const href = parsed.data;
    const chain = editor.chain().focus();

    if (editor.state.selection.empty && !state.isLink) {
      chain
        .insertContent({
          type: "text",
          text: href,
          marks: [{ type: "link", attrs: { href } }],
        })
        .run();
    } else {
      chain.extendMarkRange("link").setLink({ href }).run();
    }

    closeLinkDialog();
  }

  function handleLinkRemove() {
    editor?.chain().focus().extendMarkRange("link").unsetLink().run();
    closeLinkDialog();
  }

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    // Reset the input so choosing the same file again still fires a change.
    event.target.value = "";

    if (file === undefined || editor === null) {
      return;
    }

    const result = await upload(file);

    if (!result.ok) {
      toast({ title: result.message, variant: "danger" });
      return;
    }

    editor
      .chain()
      .focus()
      .setImage({ src: result.url, alt: IMAGE_ALT_TEXT })
      .run();
  }

  return (
    <>
      {/* The link dialog is a native dialog outside the scroll row, so the
          horizontal overflow cannot clip it. */}
      <div
        role="toolbar"
        aria-label={TOOLBAR_LABEL}
        className="no-scrollbar editor-toolbar-sticky sticky z-10 flex w-full min-w-0 flex-nowrap items-center gap-1 overflow-x-auto border-b border-border bg-surface px-3 py-2 md:px-card"
      >
        <div className="flex items-center gap-1">
          <ToolbarButton
            label="عنوان بزرگ"
            active={state.headingLevel === 2}
            disabled={disabled}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 2 }).run()
            }
          >
            <HeadingIcon className="size-4" />
            <span aria-hidden="true" className="text-label-sm">
              ۲
            </span>
          </ToolbarButton>

          <ToolbarButton
            label="عنوان کوچک"
            active={state.headingLevel === 3}
            disabled={disabled}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 3 }).run()
            }
          >
            <HeadingIcon className="size-4" />
            <span aria-hidden="true" className="text-label-sm">
              ۳
            </span>
          </ToolbarButton>

          <ToolbarButton
            label="پررنگ"
            active={state.isBold}
            disabled={disabled}
            onClick={() => editor?.chain().focus().toggleBold().run()}
          >
            <BoldIcon className="size-4" />
          </ToolbarButton>

          <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-border" />

          {/* The link item opens a dialog, so it is not a pressed toggle. */}
          <ToolbarButton
            label="پیوند"
            disabled={disabled}
            onClick={openLinkDialog}
          >
            <LinkIcon className="size-4" />
          </ToolbarButton>

          <ToolbarButton
            label="فهرست"
            active={state.isBulletList}
            disabled={disabled}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
          >
            <BulletListIcon className="size-4" />
          </ToolbarButton>

          <ToolbarButton
            label="فهرست شماره‌دار"
            active={state.isOrderedList}
            disabled={disabled}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          >
            <OrderedListIcon className="size-4" />
          </ToolbarButton>

          <ToolbarButton
            label="نقل‌قول"
            active={state.isBlockquote}
            disabled={disabled}
            onClick={() => editor?.chain().focus().toggleBlockquote().run()}
          >
            <QuoteIcon className="size-4" />
          </ToolbarButton>

          <ToolbarButton
            label="کد"
            active={state.isCode}
            disabled={disabled}
            onClick={() => editor?.chain().focus().toggleCode().run()}
          >
            <CodeIcon className="size-4" />
          </ToolbarButton>

          <ToolbarButton
            label={IMAGE_LABEL}
            disabled={disabled}
            loading={pending}
            onClick={() => fileInputRef.current?.click()}
          >
            <ImageIcon className="size-4" />
          </ToolbarButton>
        </div>

        {trailing ? (
          <div className="ms-auto hidden shrink-0 items-center gap-2 ps-2 md:flex">
            {trailing}
          </div>
        ) : null}
      </div>

      <Dialog
        open={isLinkDialogOpen}
        onClose={closeLinkDialog}
        title={LINK_DIALOG_TITLE}
        footer={
          <>
            {linkWasActive ? (
              <Button
                type="button"
                variant="danger"
                onClick={handleLinkRemove}
              >
                حذف پیوند
              </Button>
            ) : null}
            <Button type="button" variant="secondary" onClick={closeLinkDialog}>
              انصراف
            </Button>
            <Button type="button" onClick={handleLinkSubmit}>
              تأیید
            </Button>
          </>
        }
      >
        <Input
          label={LINK_FIELD_LABEL}
          dir="ltr"
          placeholder={LINK_FIELD_PLACEHOLDER}
          value={linkValue}
          error={linkError}
          onChange={(event) => {
            setLinkValue(event.target.value);
            setLinkError(undefined);
          }}
        />
      </Dialog>

      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_MIME_TYPES}
        aria-label={IMAGE_LABEL}
        className="sr-only"
        onChange={handleImageChange}
      />
    </>
  );
}
