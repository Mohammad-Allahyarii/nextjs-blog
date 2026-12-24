"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useRouter } from "@bprogress/next/app";

import {
  createPostAction,
  updatePostAction,
} from "@/src/app/dashboard/posts/actions";
import Card from "@/src/components/ui/card";
import Input from "@/src/components/common/input";
import CoverImageField from "@/src/components/dashboard/posts/cover-image-field";
import MarkdownEditor from "@/src/components/dashboard/posts/markdown-editor";
import PostFormActionBar from "@/src/components/dashboard/posts/post-form-action-bar";
import PostStatusBadge from "@/src/components/dashboard/posts/post-status-badge";
import PostTitleField from "@/src/components/dashboard/posts/post-title-field";
import TagPicker from "@/src/components/dashboard/posts/tag-picker";
import { useUnsavedChangesGuard } from "@/src/components/dashboard/posts/use-unsaved-changes-guard";
import LinkIcon from "@/src/components/icons/link-icon";
import Select, { type SelectOption } from "@/src/components/ui/select";
import Textarea from "@/src/components/ui/textarea";
import { useToast } from "@/src/components/ui/toast";
import { PostStatus } from "@/src/generated/prisma/enums";
import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";
import { POST_EXCERPT_MAX_LENGTH } from "@/src/lib/constants/post-content.constants";
import { POST_MAX_TAGS } from "@/src/lib/constants/post.constants";
import {
  getEditPostPath,
  POSTS_PATH,
} from "@/src/lib/constants/post-routes.constants";
import {
  isSlugLocked,
  type PostSaveIntent,
} from "@/src/lib/post-status";
import type {
  PostActionState,
  PostEditorData,
  PostFieldErrors,
  PostFormOptions,
} from "@/src/lib/types/post.types";
import { isFileDrag } from "@/src/lib/utils/file-drag.utils";
import { cn } from "@/src/lib/utils/ui.utils";

const INITIAL_STATE: PostActionState = { status: "idle" };

const CATEGORY_PLACEHOLDER = "بدون دسته‌بندی";
const EXCERPT_HINT = "اگر خالی بماند از ابتدای متن ساخته می‌شود.";
const SLUG_CREATE_HINT =
  "فقط حروف لاتین کوچک، عدد و خط تیره. اگر خالی بماند به‌طور خودکار ساخته می‌شود.";
const SLUG_EDIT_HINT = "اگر خالی بماند، آدرس تغییر نمی‌کند.";
const SLUG_LOCKED_HINT = "آدرس مقاله‌ی منتشرشده قابل تغییر نیست.";

const STATUS_LABEL = "وضعیت سند";
const CREATE_STATUS_LABEL = "پیش‌نویس جدید";
const SLUG_LABEL = "پیوند یکتا (Slug)";
const SLUG_PREFIX = `${BLOG_PATH}/`;
const EXCERPT_LABEL = "چکیده";
const PUBLICATION_CARD_TITLE = "مشخصات انتشار";
const SEO_CARD_TITLE = "بهینه‌سازی جستجو (SEO)";

type PostFormCommonProps = {
  options: PostFormOptions;
  cloudName: string | undefined;
  publishesImmediately: boolean;
  notices?: ReactNode;
};

type PostFormProps =
  | ({ mode: "create" } & PostFormCommonProps)
  | ({ mode: "edit"; post: PostEditorData } & PostFormCommonProps);

export default function PostForm(props: PostFormProps) {
  const { options, cloudName, publishesImmediately, notices } = props;
  const mode = props.mode;
  const post = props.mode === "edit" ? props.post : null;

  const router = useRouter();
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const { markSaved } = useUnsavedChangesGuard(formRef);
  // Only the button that started the request shows a spinner.
  const [pendingIntent, setPendingIntent] = useState<PostSaveIntent | null>(
    null,
  );

  const slugId = useId();
  const excerptId = useId();
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");

  // A file dropped outside the cover zone must not navigate away from the
  // editor. Text drags are left alone so the Tiptap editor keeps working.
  useEffect(() => {
    function handleWindowDragOver(event: DragEvent) {
      if (isFileDrag(event.dataTransfer)) event.preventDefault();
    }

    function handleWindowDrop(event: DragEvent) {
      if (isFileDrag(event.dataTransfer)) event.preventDefault();
    }

    window.addEventListener("dragover", handleWindowDragOver);
    window.addEventListener("drop", handleWindowDrop);

    return () => {
      window.removeEventListener("dragover", handleWindowDragOver);
      window.removeEventListener("drop", handleWindowDrop);
    };
  }, []);

  const [state, formAction, pending] = useActionState(
    async (
      previous: PostActionState,
      formData: FormData,
    ): Promise<PostActionState> => {
      const result =
        mode === "edit"
          ? await updatePostAction(previous, formData)
          : await createPostAction(previous, formData);

      if (result.status === "success") {
        toast({ title: result.message, variant: "success" });
        markSaved();

        if (formData.get("intent") === "submit") {
          router.push(POSTS_PATH);
        } else if (mode === "create") {
          router.replace(getEditPostPath(result.postId));
        }
      } else if (result.status === "error") {
        // Field errors are shown inline; only the summary becomes a toast.
        toast({ title: result.message, variant: "danger" });
      }

      return result;
    },
    INITIAL_STATE,
  );

  const fieldErrors: PostFieldErrors =
    state.status === "error" ? (state.fieldErrors ?? {}) : {};

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // The action is dispatched by hand: a form action would reset the fields
    // React controls after the request, even when it fails.
    event.preventDefault();

    const form = event.currentTarget;
    const nativeEvent = event.nativeEvent;
    const submitter =
      nativeEvent instanceof SubmitEvent &&
      nativeEvent.submitter instanceof HTMLButtonElement
        ? nativeEvent.submitter
        : null;

    const formData =
      submitter === null ? new FormData(form) : new FormData(form, submitter);

    if (submitter === null) {
      formData.append("intent", "draft");
    }

    setPendingIntent(submitter?.value === "submit" ? "submit" : "draft");

    startTransition(() => {
      formAction(formData);
    });
  }

  const slugLocked = post !== null && isSlugLocked(post.publishedAt);
  const showsDraftButton =
    post === null ||
    post.status === PostStatus.DRAFT ||
    post.status === PostStatus.REJECTED;
  const keepsPublishedStatus =
    post !== null &&
    (post.status === PostStatus.PENDING ||
      post.status === PostStatus.PUBLISHED);

  const primaryLabel = keepsPublishedStatus
    ? "ذخیره‌ی تغییرات"
    : publishesImmediately
      ? "انتشار"
      : "ارسال برای بررسی";

  const slugHint = slugLocked
    ? SLUG_LOCKED_HINT
    : mode === "edit"
      ? SLUG_EDIT_HINT
      : SLUG_CREATE_HINT;

  const isExcerptOverLimit = excerpt.length > POST_EXCERPT_MAX_LENGTH;

  const categoryOptions: SelectOption[] = [
    { value: "", label: CATEGORY_PLACEHOLDER },
    ...options.categories.map((category) => ({
      value: String(category.id),
      label: category.name,
    })),
  ];

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="flex w-full flex-col gap-grid"
    >
      <PostFormActionBar
        mode={mode}
        showsDraftButton={showsDraftButton}
        primaryLabel={primaryLabel}
        pending={pending}
        pendingIntent={pendingIntent}
      />

      {notices ? <div className="flex flex-col gap-3">{notices}</div> : null}

      <div className="flex flex-col gap-grid lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <Card className="flex flex-col gap-grid p-card md:p-featured">
          <PostTitleField
            defaultValue={post?.title ?? ""}
            error={fieldErrors.title}
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={slugId}
              className="flex items-center gap-1 text-body-sm font-medium text-foreground"
            >
              <LinkIcon className="size-4 text-muted-foreground" />
              {SLUG_LABEL}
            </label>

            <div className="flex items-start gap-2">
              <span
                dir="ltr"
                className="inline-flex h-11 shrink-0 items-center rounded-control bg-surface-muted px-3 text-body-sm text-subtle-foreground select-none"
              >
                {SLUG_PREFIX}
              </span>

              <Input
                id={slugId}
                name="slug"
                dir="ltr"
                hideLabel
                defaultValue={post?.slug ?? ""}
                disabled={slugLocked}
                hint={slugHint}
                error={fieldErrors.slug}
                className="min-w-0 flex-1"
              />
            </div>
          </div>

          <CoverImageField
            defaultValue={post?.coverImage ?? null}
            cloudName={cloudName}
            error={fieldErrors.coverImage}
          />

          <MarkdownEditor
            name="content"
            defaultValue={post?.content ?? ""}
            cloudName={cloudName}
            error={fieldErrors.content}
          />
        </Card>

        <div className="flex flex-col gap-grid lg:sticky lg:top-18">
          <Card title={PUBLICATION_CARD_TITLE}>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <span className="text-body-sm font-medium text-foreground">
                  {STATUS_LABEL}
                </span>
                <div className="flex h-11 items-center rounded-control bg-surface-muted px-3.5">
                  {post ? (
                    <PostStatusBadge status={post.status} />
                  ) : (
                    <span className="text-body-sm text-muted-foreground">
                      {CREATE_STATUS_LABEL}
                    </span>
                  )}
                </div>
              </div>

              <Select
                name="categoryId"
                label="دسته‌بندی"
                options={categoryOptions}
                defaultValue={
                  post === null || post.categoryId === null
                    ? ""
                    : String(post.categoryId)
                }
                error={fieldErrors.categoryId}
              />

              <TagPicker
                options={options.tags}
                defaultSelected={post?.tags ?? []}
                maxSelected={POST_MAX_TAGS}
                error={fieldErrors.tagNames}
              />

              {post ? (
                <input type="hidden" name="id" value={String(post.id)} />
              ) : null}
            </div>
          </Card>

          <Card title={SEO_CARD_TITLE}>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor={excerptId}
                  className="text-body-sm font-medium text-foreground"
                >
                  {EXCERPT_LABEL}
                </label>
                <span
                  dir="ltr"
                  className={cn(
                    "text-label",
                    isExcerptOverLimit
                      ? "text-danger"
                      : "text-subtle-foreground",
                  )}
                >
                  {`${excerpt.length} / ${POST_EXCERPT_MAX_LENGTH}`}
                </span>
              </div>

              <Textarea
                id={excerptId}
                name="excerpt"
                rows={4}
                value={excerpt}
                onChange={(event) => setExcerpt(event.target.value)}
                hint={EXCERPT_HINT}
                error={fieldErrors.excerpt}
              />
            </div>
          </Card>
        </div>
      </div>
    </form>
  );
}
