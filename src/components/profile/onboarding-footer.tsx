import { SITE_NAME } from "@/src/lib/constants/site.constants";

/** Minimal editorial footer of the onboarding screen. */
export default function OnboardingFooter() {
  return (
    <footer className="border-t border-border bg-surface-notebook">
      <div className="mx-auto flex w-full max-w-canvas flex-col items-center gap-1 px-gutter py-4 text-center text-body-sm text-subtle-foreground md:flex-row md:justify-between md:text-start">
        <span>© ۱۴۰۵ {SITE_NAME} · تمامی حقوق محفوظ است</span>
        <span>طراحی‌شده برای خواندن بدون شتاب</span>
      </div>
    </footer>
  );
}
