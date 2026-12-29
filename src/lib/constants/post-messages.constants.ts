import { RATE_LIMITED_MESSAGE } from "@/src/lib/constants/rate-limit.constants";

export const POST_MESSAGES = {
  invalidInput: "اطلاعات واردشده معتبر نیست. لطفاً فرم را بررسی کنید.",
  genericError: "ذخیره‌ی مقاله انجام نشد. لطفاً دوباره تلاش کنید.",
  deleteGenericError: "حذف مقاله انجام نشد. لطفاً دوباره تلاش کنید.",
  rateLimited: RATE_LIMITED_MESSAGE,
  slugTaken: "این آدرس قبلاً استفاده شده است.",
  slugLocked: "پس از انتشار، آدرس مقاله قابل تغییر نیست.",
  categoryInvalid: "دسته‌بندی انتخاب‌شده معتبر نیست.",
  tagsInvalid: "برچسب‌های انتخاب‌شده معتبر نیستند.",
  coverImageInvalid: "تصویر شاخص معتبر نیست. لطفاً دوباره آپلود کنید.",
  imageInvalid: "تصویر داخل مقاله معتبر نیست. لطفاً دوباره آپلود کنید.",
  imageCheckUnavailable: "بررسی تصویر ممکن نشد",
  tooManyImages: "تعداد تصاویر تازه‌ی مقاله بیش از ۲۰ مورد است.",
  notFoundOrChanged: "مقاله پیدا نشد یا در همین مدت تغییر کرده است. صفحه را دوباره باز کنید.",
  archived: "این مقاله بایگانی شده و قابل ویرایش نیست.",
  publishChangesNotice:
    "با انتشار تغییرات، این نوشته تا زمان تأیید دوباره از سایت برداشته می‌شود.",
  publishedCannotBecomeDraft:
    "مقاله‌ی منتشرشده را نمی‌توان به پیش‌نویس تبدیل کرد. برای ویرایش، از «انتشار تغییرات» استفاده کنید.",
  savedDraft: "پیش‌نویس ذخیره شد.",
  published: "مقاله منتشر شد.",
  submittedForReview: "مقاله برای بررسی ارسال شد.",
  deleted: "مقاله حذف شد.",
} as const;
