import { ButtonLink } from "@/src/components/common/Button";
import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";

export default function HomeHero() {
  return (
    <section className="mx-auto flex w-full max-w-canvas flex-col items-center px-gutter py-hero text-center">
      <h1 className="max-w-reading text-headline-xl text-foreground md:text-display">
        تأملی در هنر نوشتن و معماری کلمات برای عصر توجه
      </h1>

      <p className="mt-6 max-w-reading text-body-md text-muted-foreground md:text-body-lg">
        کاوشی موشکافانه در خلق محتوا، تفکر شفاف و روایت‌گری اصیل برای نویسندگان
        و اندیشمندان مستقل.
      </p>

      <div className="mt-10 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
        <ButtonLink href={BLOG_PATH} size="md">
          شروع مطالعه
        </ButtonLink>
        <ButtonLink href="/dashboard/posts/new" variant="outline" size="md">
          شروع نوشتن
        </ButtonLink>
      </div>
    </section>
  );
}
