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
import { usePathname } from "next/navigation";

import {
  createPostAction,
  updatePostAction,
} from "@/src/app/dashboard/posts/actions";
import Input from "@/src/components/common/input";
import CoverImageField from "@/src/components/dashboard/posts/cover-image-field";
import MarkdownEditor from "@/src/components/dashboard/posts/markdown-editor";
import PostFormActionBar from "@/src/components/dashboard/posts/post-form-action-bar";
import PostFormNotice from "@/src/components/dashboard/posts/post-form-notice";
import PostStatusBadge from "@/src/components/dashboard/posts/post-status-badge";
import PostTitleField from "@/src/components/dashboard/posts/post-title-field";
import TagPicker from "@/src/components/dashboard/posts/tag-picker";
import { useDraftAutosave } from "@/src/components/dashboard/posts/use-draft-autosave";
import { setAutosaveBadgeActive } from "@/src/lib/utils/autosave-badge.utils";
import { useUnsavedChangesGuard } from "@/src/components/dashboard/posts/use-unsaved-changes-guard";
import AlertIcon from "@/src/components/icons/alert-icon";
import Badge from "@/src/components/ui/badge";
import ConfirmDialog from "@/src/components/ui/confirm-dialog";
import Select, { type SelectOption } from "@/src/components/ui/select";
import Textarea from "@/src/components/ui/textarea";
import { useToast } from "@/src/components/ui/toast";
import { PostStatus } from "@/src/generated/prisma/enums";
import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";
import { POST_EXCERPT_MAX_LENGTH } from "@/src/lib/constants/post-content.constants";
import { POST_MAX_TAGS } from "@/src/lib/constants/post.constants";
import { POST_MESSAGES } from "@/src/lib/constants/post-messages.constants";
import {
  getEditPostPath,
  NEW_POST_PATH,
  POSTS_PATH,
} from "@/src/lib/constants/post-routes.constants";
import {
  isSlugLocked,
  type PostSaveIntent,
} from "@/src/lib/post-status";
import {
  getManualSaveAction,
  isAutosaveEligible,
} from "@/src/lib/utils/post-autosave.utils";
import {
  isPostFormDirty,
  readPostFormValues,
  type PostFormValues,
} from "@/src/lib/utils/post-form-values.utils";
import type {
  PostActionState,
  PostEditorData,
  PostFieldErrors,
  PostFieldName,
  PostFormOptions,
} from "@/src/lib/types/post.types";
import { toPersianDigits } from "@/src/lib/utils/digits.utils";
import { isFileDrag } from "@/src/lib/utils/file-drag.utils";
import { cn } from "@/src/lib/utils/ui.utils";

const INITIAL_STATE: PostActionState = { status: "idle" };

const EMPTY_FORM_VALUES: PostFormValues = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  categoryId: "",
  coverImage: "",
  tagNames: [],
};

const CATEGORY_PLACEHOLDER = "بدون دسته‌بندی";
const EXCERPT_HINT = "اگر خالی بماند از ابتدای متن ساخته می‌شود.";
const SLUG_CREATE_HINT =
  "فقط حروف لاتین کوچک، عدد و خط تیره. اگر خالی بماند به‌طور خودکار ساخته می‌شود.";
const SLUG_EDIT_HINT = "اگر خالی بماند، آدرس تغییر نمی‌کند.";
const SLUG_LOCKED_HINT = "آدرس مقاله‌ی منتشرشده قابل تغییر نیست.";

const STATUS_LABEL = "وضعیت سند";
const CREATE_STATUS_LABEL = "پیش‌نویس جدید";
const SLUG_LABEL = "نشانی یکتا (Slug)";
const SLUG_PREFIX = `${BLOG_PATH}/`;
const EXCERPT_LABEL = "چکیده نوشته";
const ERROR_SUMMARY_TITLE = "مورد در فرم نیاز به اصلاح دارد:";
const ERROR_SUMMARY_COUNT = "خطا";
const PUBLISH_CHANGES_LABEL = "انتشار تغییرات";
const SAVE_CHANGES_LABEL = "ذخیره‌ی تغییرات";
const CONFIRM_PUBLISH_TITLE = "ارسال برای تأیید";
const CONFIRM_PUBLISH_LABEL = "ارسال برای تأیید";
const CANCEL_LABEL = "انصراف";

const WRITING_SECTION_LABEL = "محیط نوشتن";
const SETTINGS_LABEL = "تنظیمات نوشته";
const SIDE_CARD_CLASSES =
  "flex min-w-0 flex-col gap-3 rounded-card border border-border bg-surface p-4";

const FIELD_ANCHORS: Record<PostFieldName, string> = {
  title: "field-title",
  slug: "field-slug",
  excerpt: "field-excerpt",
  content: "field-content",
  coverImage: "field-cover",
  categoryId: "field-category",
  tagNames: "field-tags",
};

const FIELD_ORDER: readonly PostFieldName[] = [
  "title",
  "slug",
  "excerpt",
  "content",
  "coverImage",
  "categoryId",
  "tagNames",
];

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
  const isPublishedPost = post?.status === PostStatus.PUBLISHED;
  const requiresPublishConfirmation = isPublishedPost && !publishesImmediately;

  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [resetToken, setResetToken] = useState(0);
  const { markSaved, markSavedSnapshot } = useUnsavedChangesGuard(
    formRef,
    resetToken,
  );
  // Only the button that started the request shows a spinner.
  const [pendingIntent, setPendingIntent] = useState<PostSaveIntent | null>(
    null,
  );
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);
  const pendingPublishRef = useRef<FormData | null>(null);

  const slugId = useId();
  const excerptId = useId();
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [savedPostId, setSavedPostId] = useState<string | null>(
    post?.id ?? null,
  );
  const [currentStatus, setCurrentStatus] = useState<PostStatus | null>(
    post?.status ?? null,
  );
  const [coverUploading, setCoverUploading] = useState(false);
  const [bodyUploading, setBodyUploading] = useState(false);
  const autosaveEligible = isAutosaveEligible({
    mode,
    status: currentStatus,
  });

  const autosave = useDraftAutosave({
    formRef,
    enabled: autosaveEligible,
    initialPostId: post?.id ?? null,
    initialUpdatedAt: post ? post.updatedAt.toISOString() : null,
    initialSlug: post?.slug ?? "",
    isUploading: coverUploading || bodyUploading,
    resetToken,
    onSaved: markSavedSnapshot,
    onCreated: (postId) => {
      // Keep the mounted editor alive: no router navigation, so the cursor and
      // typed text stay exactly where they are.
      window.history.replaceState(null, "", getEditPostPath(postId));
      setSavedPostId(postId);
      setCurrentStatus(PostStatus.DRAFT);
    },
  });

  // Publish the real autosave state for the dashboard topbar badge. A failed
  // or conflicting save clears it, so the badge never says active while the
  // action bar shows a failure.
  const autosaveFailed =
    autosave.indicator.state === "error" ||
    autosave.indicator.state === "conflict";
  const autosaveBadgeActive = autosaveEligible && !autosaveFailed;
  useEffect(() => {
    setAutosaveBadgeActive(autosaveBadgeActive);
  }, [autosaveBadgeActive]);
  useEffect(() => {
    return () => setAutosaveBadgeActive(false);
  }, []);

  // Activity can keep a hidden /new page alive with its old state. When that
  // page is shown again, or /new is opened while a created post is still in
  // the form, reset to a fresh empty draft.
  const wasHiddenRef = useRef(false);
  useEffect(() => {
    return () => {
      wasHiddenRef.current = true;
    };
  }, []);
  useEffect(() => {
    if (mode !== "create") return;
    if (pathname !== NEW_POST_PATH) return;
    if (typeof window === "undefined") return;
    if (window.location.pathname !== NEW_POST_PATH) return;
    if (!wasHiddenRef.current && savedPostId === null) return;

    const form = formRef.current;
    const snapshot =
      form === null ? null : readPostFormValues(new FormData(form));
    const hasContent =
      snapshot !== null && isPostFormDirty(snapshot, EMPTY_FORM_VALUES);
    wasHiddenRef.current = false;
    if (savedPostId === null && !hasContent) return;

    setSavedPostId(null);
    setCurrentStatus(null);
    setExcerpt("");
    setResetToken((token) => token + 1);
  }, [formRef, mode, pathname, savedPostId]);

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
      try {
        // A manual submit waits for an autosave already in flight, then uses
        // the id it created instead of creating a second post.
        await autosave.waitForInFlight();
        const postId = autosave.getSavedPostId();
        if (postId !== null) formData.set("id", postId);

        const result =
          getManualSaveAction(postId) === "update"
            ? await updatePostAction(previous, formData)
            : await createPostAction(previous, formData);

        if (result.status === "success") {
          toast({ title: result.message, variant: "success" });
          markSaved();
          autosave.applyManualSave({
            postId: result.postId,
            updatedAt: result.updatedAt,
          });
          setSavedPostId(result.postId);
          setCurrentStatus(result.postStatus);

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
      } finally {
        autosave.finishManualSubmit();
      }
    },
    INITIAL_STATE,
  );

  const fieldErrors: PostFieldErrors =
    state.status === "error" ? (state.fieldErrors ?? {}) : {};

  const summaryErrors = FIELD_ORDER.flatMap((field) => {
    const message = fieldErrors[field];
    return message === undefined ? [] : [{ field, message }];
  });

  function submitFormData(formData: FormData) {
    // Cancel any scheduled autosave and block a second manual submit while the
    // first one waits for an in-flight autosave.
    if (!autosave.pauseForManualSubmit()) return;

    setPendingIntent(formData.get("intent") === "submit" ? "submit" : "draft");

    startTransition(() => {
      formAction(formData);
    });
  }

  function handleConfirmPublish() {
    const formData = pendingPublishRef.current;
    pendingPublishRef.current = null;
    setConfirmPublishOpen(false);
    if (formData === null) return;
    submitFormData(formData);
  }

  function handleCancelPublish() {
    // Cancelling keeps the edits, autosave state and unsaved guard untouched.
    pendingPublishRef.current = null;
    setConfirmPublishOpen(false);
  }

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

    if (isPublishedPost) {
      // A published post has one save intent only. Implicit submits (Enter) and
      // any stray draft submitter must still request publication.
      formData.set("intent", "submit");
    } else if (submitter === null) {
      formData.append("intent", "draft");
    }

    // Every submit path, including implicit ones, passes this gate before the
    // post is sent for review.
    if (requiresPublishConfirmation) {
      pendingPublishRef.current = formData;
      setConfirmPublishOpen(true);
      return;
    }

    submitFormData(formData);
  }

  const slugLocked = post !== null && isSlugLocked(post.publishedAt);
  const showsDraftButton =
    post === null ||
    post.status === PostStatus.DRAFT ||
    post.status === PostStatus.REJECTED;

  const primaryLabel = isPublishedPost
    ? PUBLISH_CHANGES_LABEL
    : post?.status === PostStatus.PENDING
      ? SAVE_CHANGES_LABEL
      : publishesImmediately
        ? "انتشار"
        : "ارسال برای بررسی";

  const slugHint = slugLocked
    ? SLUG_LOCKED_HINT
    : mode === "edit"
      ? SLUG_EDIT_HINT
      : SLUG_CREATE_HINT;

  const excerptOverLimitBy = excerpt.length - POST_EXCERPT_MAX_LENGTH;
  const isExcerptOverLimit = excerptOverLimitBy > 0;
  const excerptOverLimitMessage = isExcerptOverLimit
    ? `چکیده‌ی ذخیره‌شده ${toPersianDigits(String(excerptOverLimitBy))} نویسه بیشتر از سقف ${toPersianDigits(String(POST_EXCERPT_MAX_LENGTH))} نویسه است. برای ذخیره، آن را کوتاه کنید یا خالی بگذارید تا از متن مقاله ساخته شود.`
    : undefined;
  // The over-limit message comes first so the count is always visible with a
  // clear Persian explanation; otherwise the server error is shown.
  const excerptError = excerptOverLimitMessage ?? fieldErrors.excerpt;
  const excerptCounter = toPersianDigits(
    `${excerpt.length} / ${POST_EXCERPT_MAX_LENGTH}`,
  );

  const categoryOptions: SelectOption[] = [
    { value: "", label: CATEGORY_PLACEHOLDER },
    ...options.categories.map((category) => ({
      value: String(category.id),
      label: category.name,
    })),
  ];

  const heading = mode === "create" ? "نوشته‌ی جدید" : "ویرایش مقاله";

  return (
    <form
      key={resetToken}
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      className="flex w-full min-w-0 flex-col gap-grid"
    >
      <h1 className="sr-only">{heading}</h1>

      <PostFormActionBar
        mode={mode}
        showsDraftButton={showsDraftButton}
        primaryLabel={primaryLabel}
        pending={pending}
        pendingIntent={pendingIntent}
        autosaveIndicator={
          autosaveEligible ? autosave.indicator : null
        }
      />

      {requiresPublishConfirmation ? (
        <PostFormNotice tone="warning" title={PUBLISH_CHANGES_LABEL}>
          {POST_MESSAGES.publishChangesNotice}
        </PostFormNotice>
      ) : null}

      {notices ? <div className="flex flex-col gap-3">{notices}</div> : null}

      {summaryErrors.length > 0 ? (
        <div
          role="alert"
          className="flex flex-col gap-2 rounded-card border border-danger bg-danger-soft px-card py-3 md:flex-row md:items-start md:justify-between md:gap-grid"
        >
          <div className="flex min-w-0 items-start gap-2">
            <AlertIcon className="mt-0.5 size-5 shrink-0 text-danger" />
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-label-md text-danger">
                {toPersianDigits(String(summaryErrors.length))}{" "}
                {ERROR_SUMMARY_TITLE}
              </p>
              <ul className="flex flex-wrap gap-x-grid gap-y-1 text-body-sm text-danger">
                {summaryErrors.map(({ field, message }) => (
                  <li key={field}>
                    <a
                      href={`#${FIELD_ANCHORS[field]}`}
                      className="focus-ring rounded-control underline hover:text-primary-hover"
                    >
                      {message}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <Badge variant="danger" className="shrink-0 self-start">
            {toPersianDigits(String(summaryErrors.length))} {ERROR_SUMMARY_COUNT}
          </Badge>
        </div>
      ) : null}

      <div className="grid min-w-0 grid-cols-1 gap-grid lg:grid-cols-12 lg:items-start">
        <section
          aria-label={WRITING_SECTION_LABEL}
          className="flex min-w-0 flex-col rounded-card border border-border bg-surface lg:col-span-8"
        >
          <div
            id="field-title"
            className="rounded-t-card border-b border-rule-line bg-surface-notebook px-4 pb-3 pt-4 md:px-featured"
          >
            <PostTitleField
              defaultValue={post?.title ?? ""}
              error={fieldErrors.title}
            />
          </div>

          <div id="field-content" className="flex min-w-0 flex-col">
            <MarkdownEditor
              name="content"
              defaultValue={post?.content ?? ""}
              cloudName={cloudName}
              error={fieldErrors.content}
              onUploadingChange={setBodyUploading}
            />
          </div>
        </section>

        <aside
          id="post-settings"
          aria-label={SETTINGS_LABEL}
          className="flex min-w-0 flex-col gap-grid lg:col-span-4 lg:sticky lg:top-18"
        >
          <section id="field-cover" className={SIDE_CARD_CLASSES}>
            <CoverImageField
              defaultValue={post?.coverImage ?? null}
              cloudName={cloudName}
              error={fieldErrors.coverImage}
              onUploadingChange={setCoverUploading}
            />
          </section>

          <section className={SIDE_CARD_CLASSES}>
            <div className="flex flex-col gap-1.5">
              <span className="text-label-md text-foreground">
                {STATUS_LABEL}
              </span>
              <div className="flex min-h-control-touch items-center rounded-control bg-surface-muted px-3.5">
                {post ? (
                  <PostStatusBadge status={post.status} />
                ) : (
                  <span className="text-body-sm text-muted-foreground">
                    {CREATE_STATUS_LABEL}
                  </span>
                )}
              </div>
            </div>

            <div id="field-category" className="min-w-0 border-t border-rule-line pt-3">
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
            </div>

            <div id="field-tags" className="min-w-0 border-t border-rule-line pt-3">
              <TagPicker
                options={options.tags}
                defaultSelected={post?.tags ?? []}
                maxSelected={POST_MAX_TAGS}
                error={fieldErrors.tagNames}
              />
            </div>

            {savedPostId !== null ? (
              <input type="hidden" name="id" value={savedPostId} />
            ) : null}
          </section>

          <section className={SIDE_CARD_CLASSES}>
            <div
              id="field-slug"
              className="flex min-w-0 flex-col gap-1.5"
            >
              <label
                htmlFor={slugId}
                className="text-label-md text-foreground"
              >
                {SLUG_LABEL}
              </label>

              <div className="flex min-w-0 items-start gap-2">
                <span
                  dir="ltr"
                  className="inline-flex h-control-md max-lg:h-control-touch shrink-0 items-center rounded-control bg-surface-muted px-3 text-body-sm text-subtle-foreground select-none"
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

            <div
              id="field-excerpt"
              className="flex min-w-0 flex-col gap-1.5 border-t border-rule-line pt-3"
            >
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor={excerptId}
                  className="text-label-md text-foreground"
                >
                  {EXCERPT_LABEL}
                </label>
                <span
                  dir="ltr"
                  className={cn(
                    "text-label-sm tabular-nums",
                    isExcerptOverLimit
                      ? "text-danger"
                      : "text-subtle-foreground",
                  )}
                >
                  {excerptCounter}
                </span>
              </div>

              <Textarea
                id={excerptId}
                name="excerpt"
                size="sm"
                rows={3}
                maxLength={POST_EXCERPT_MAX_LENGTH}
                value={excerpt}
                onChange={(event) => setExcerpt(event.target.value)}
                hint={EXCERPT_HINT}
                error={excerptError}
              />
            </div>
          </section>
        </aside>
      </div>

      {requiresPublishConfirmation ? (
        <ConfirmDialog
          open={confirmPublishOpen}
          onClose={handleCancelPublish}
          onConfirm={handleConfirmPublish}
          title={CONFIRM_PUBLISH_TITLE}
          description={POST_MESSAGES.publishChangesNotice}
          confirmLabel={CONFIRM_PUBLISH_LABEL}
          cancelLabel={CANCEL_LABEL}
        />
      ) : null}
    </form>
  );
}
