"use client";

import {
  startTransition,
  useActionState,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";

import {
  createPostAction,
  updatePostAction,
} from "@/src/app/dashboard/posts/actions";
import { Button, ButtonLink } from "@/src/components/common/Button";
import Input from "@/src/components/common/input";
import CoverImageField from "@/src/components/dashboard/posts/cover-image-field";
import MarkdownEditor from "@/src/components/dashboard/posts/markdown-editor";
import PostStatusBadge from "@/src/components/dashboard/posts/post-status-badge";
import TagPicker from "@/src/components/dashboard/posts/tag-picker";
import { useUnsavedChangesGuard } from "@/src/components/dashboard/posts/use-unsaved-changes-guard";
import Select, { type SelectOption } from "@/src/components/ui/select";
import Textarea from "@/src/components/ui/textarea";
import { useToast } from "@/src/components/ui/toast";
import { PostStatus } from "@/src/generated/prisma/enums";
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

const INITIAL_STATE: PostActionState = { status: "idle" };

const CATEGORY_PLACEHOLDER = "بدون دسته‌بندی";
const EXCERPT_HINT = "اگر خالی بماند از ابتدای متن ساخته می‌شود.";
const SLUG_CREATE_HINT =
  "فقط حروف لاتین کوچک، عدد و خط تیره. اگر خالی بماند به‌طور خودکار ساخته می‌شود.";
const SLUG_EDIT_HINT = "اگر خالی بماند، آدرس تغییر نمی‌کند.";
const SLUG_LOCKED_HINT = "آدرس مقاله‌ی منتشرشده قابل تغییر نیست.";

type PostFormCommonProps = {
  options: PostFormOptions;
  cloudName: string | undefined;
  publishesImmediately: boolean;
};

type PostFormProps =
  | ({ mode: "create" } & PostFormCommonProps)
  | ({ mode: "edit"; post: PostEditorData } & PostFormCommonProps);

export default function PostForm(props: PostFormProps) {
  const { options, cloudName, publishesImmediately } = props;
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
      className="mx-auto flex w-full max-w-3xl flex-col gap-6"
    >
      <div className="flex flex-col gap-6 rounded-card border border-border bg-surface p-card">
        {post ? (
          <div className="flex items-center gap-2">
            <PostStatusBadge status={post.status} />
          </div>
        ) : null}

        <Input
          name="title"
          label="عنوان"
          placeholder="عنوان مقاله"
          defaultValue={post?.title ?? ""}
          error={fieldErrors.title}
        />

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
      </div>

      <div className="flex flex-col gap-6 rounded-card border border-border bg-surface p-card">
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
          defaultSelectedIds={post?.tagIds ?? []}
          maxSelected={POST_MAX_TAGS}
          error={fieldErrors.tagIds}
        />

        <Input
          name="slug"
          label="آدرس مقاله (slug)"
          dir="ltr"
          defaultValue={post?.slug ?? ""}
          disabled={slugLocked}
          hint={slugHint}
          error={fieldErrors.slug}
        />

        <Textarea
          name="excerpt"
          label="چکیده"
          rows={3}
          defaultValue={post?.excerpt ?? ""}
          hint={EXCERPT_HINT}
          error={fieldErrors.excerpt}
        />

        {post ? (
          <input type="hidden" name="id" value={String(post.id)} />
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {showsDraftButton ? (
          <Button
            type="submit"
            name="intent"
            value="draft"
            variant="secondary"
            disabled={pending}
            loading={pending && pendingIntent === "draft"}
          >
            ذخیره‌ی پیش‌نویس
          </Button>
        ) : null}

        <Button
          type="submit"
          name="intent"
          value="submit"
          disabled={pending}
          loading={pending && pendingIntent === "submit"}
        >
          {primaryLabel}
        </Button>

        <ButtonLink href={POSTS_PATH} variant="ghost">
          انصراف
        </ButtonLink>
      </div>
    </form>
  );
}
