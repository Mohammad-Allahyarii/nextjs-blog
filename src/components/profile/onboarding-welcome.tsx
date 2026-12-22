"use client";

import { useEffect, useRef } from "react";

import { ButtonLink } from "@/src/components/common/Button";
import LayoutDashboardIcon from "@/src/components/icons/layout-dashboard-icon";
import NotebookIllustration from "@/src/components/ui/notebook-illustration";
import { SITE_NAME } from "@/src/lib/constants/site.constants";

type OnboardingWelcomeProps = {
  /** The first name saved in step 1, used in the welcome heading. */
  firstName: string;
};

/** Step 2: welcome message with the home and dashboard choices. */
export default function OnboardingWelcome({ firstName }: OnboardingWelcomeProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const name = firstName.trim();

  // The step replaces the name form, so focus moves to its heading for screen
  // reader users and keyboard flow.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section
      aria-labelledby="onboarding-welcome-title"
      className="flex flex-col items-center gap-6 py-2 text-center"
    >
      <NotebookIllustration />

      <div className="flex max-w-md flex-col gap-2">
        <h1
          id="onboarding-welcome-title"
          ref={headingRef}
          tabIndex={-1}
          className="text-headline-lg text-foreground focus:outline-none"
        >
          {name === ""
            ? `به ${SITE_NAME} خوش آمدید!`
            : `به ${SITE_NAME} خوش آمدید، ${name}!`}
        </h1>
        <p className="text-body-md text-muted-foreground text-pretty">
          میز کار و دفترچه شما آماده است. می‌توانید همین حالا اولین نوشته خود را
          آغاز کنید یا به خواندن جستارهای تازه بپردازید.
        </p>
      </div>

      <div className="flex w-full flex-col gap-3 pt-2 sm:flex-row sm:justify-center">
        <ButtonLink
          href="/dashboard"
          variant="primary"
          size="md"
          className="w-full text-label-lg sm:w-auto"
        >
          <LayoutDashboardIcon className="size-5" />
          رفتن به داشبورد
        </ButtonLink>
        <ButtonLink
          href="/"
          variant="outline"
          size="md"
          className="w-full text-label-lg sm:w-auto"
        >
          مشاهده صفحه اصلی
        </ButtonLink>
      </div>
    </section>
  );
}
