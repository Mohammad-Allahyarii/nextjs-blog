import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/src/lib/utils/ui.utils";

/**
 * Button — فقط با توکن‌های globals.css (بدون hex خام).
 *
 * Variants:
 *  - primary   : کنش اصلی صفحه (طبق Single Accent Rule در هر viewport فقط یکی)
 *  - soft      : کنش ثانویه با رنگ برند (چیپ/هایلایت ملایم)
 *  - secondary : کنش ثانویه خنثی
 *  - outline   : کنش کم‌اهمیت‌تر با حاشیه
 *  - ghost     : کنش‌های سطح سوم (نوار ابزار، منو)
 *  - danger    : کنش مخرب درون ردیف (ملایم)
 *  - danger-solid : تأیید دیالوگ‌های مخرب (فقط در confirm dialog)
 *  - link      : شبیه لینک متنی
 *
 * Sizes: sm | md | lg | icon-sm | icon | icon-lg
 * Heights, touch targets and icon sizes come from the control and icon tokens.
 * Touch is below lg; desktop is lg and up.
 */
const buttonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2",
    "font-medium select-none",
    "rounded-control focus-ring motion-fast",
    "active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none",
    "disabled:pointer-events-none disabled:opacity-50",
    "aria-busy:cursor-progress",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    // آیکون‌ها در RTL با حالت LTR برعکس نشوند مگر اینکه خودتان بخواهید
  ],
  {
    variants: {
      variant: {
        primary: "bg-primary text-on-primary hover:bg-primary-hover",
        soft: "bg-primary-soft text-primary-soft-foreground hover:bg-primary-soft/70",
        secondary: "bg-surface-muted text-foreground hover:bg-border",
        outline:
          "border border-border bg-surface text-foreground hover:border-border-strong hover:bg-surface-muted",
        ghost:
          "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
        // Soft danger for row and card actions; confirm dialogs use danger-solid.
        // text-danger on danger-soft has contrast ≥ 4.5 in both themes.
        danger: "bg-danger-soft text-danger hover:bg-danger-soft/70",
        // text-on-primary روی danger در هر دو تم کنتراست ≥ 4.5 دارد (محاسبه‌شده).
        // توکن --danger-hover در globals.css نیست؛ فعلاً با opacity.
        "danger-solid": "bg-danger text-on-primary hover:opacity-90",
        link: "text-primary underline-offset-4 hover:text-primary-hover hover:underline active:scale-100",
      },
      size: {
        // Text buttons use a minimum height plus a small vertical padding, so a
        // wrapped label grows the button and one line stays the same height.
        sm: "min-h-control-sm max-lg:min-h-control-touch px-4 py-1 whitespace-normal text-label-sm [&_svg]:size-icon-sm",
        md: "min-h-control-md max-lg:min-h-control-touch px-8 py-1 max-lg:px-5 whitespace-normal text-label-lg [&_svg]:size-icon-lg",
        lg: "min-h-control-touch px-8 py-1 whitespace-normal text-label-lg [&_svg]:size-icon-lg",
        "icon-sm":
          "size-control-xs max-lg:size-control-touch whitespace-nowrap [&_svg]:size-icon-md",
        icon: "size-control-md max-lg:size-control-touch whitespace-nowrap [&_svg]:size-icon-lg",
        "icon-lg":
          "size-control-touch whitespace-nowrap [&_svg]:size-icon-lg",
      },
      fullWidth: {
        true: "w-full",
        false: "",
      },
    },
    compoundVariants: [
      // A link button is text, so it keeps no box geometry or horizontal padding,
      // on desktop or on touch.
      {
        variant: "link",
        class:
          "h-auto min-h-0 rounded-none p-0 max-lg:h-auto max-lg:min-h-0 max-lg:px-0 text-label-md [&_svg]:size-icon-sm",
      },
    ],
    defaultVariants: {
      variant: "primary",
      size: "md",
      fullWidth: false,
    },
  },
);

function Spinner() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="animate-spin"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="3"
        opacity="0.25"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export interface ButtonProps
  extends React.ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  /** وضعیت در حال انجام: دکمه غیرفعال می‌شود و اسپینر نشان می‌دهد */
  loading?: boolean;
}

// React 19: ref مثل prop عادی پاس داده می‌شود، forwardRef لازم نیست.
// اگر React 18 دارید، کامپوننت را با React.forwardRef بپیچید.
function Button({
  className,
  variant,
  size,
  fullWidth,
  loading = false,
  disabled,
  type = "button", // پیش‌فرض امن: داخل <form> سابمیت ناخواسته نمی‌کند
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size, fullWidth }), className)}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}

export interface ButtonLinkProps
  extends
    React.ComponentProps<typeof Link>,
    VariantProps<typeof buttonVariants> {}

    
function ButtonLink({
  className,
  variant,
  size,
  fullWidth,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={cn(buttonVariants({ variant, size, fullWidth }), className)}
      {...props}
    />
  );
}

export { Button, ButtonLink, buttonVariants };
