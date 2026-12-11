import { Button } from "@/src/components/common/Button";
import Icon from "@/src/components/icons/icon";

export default function ArticleActionBar() {
  return (
    <div className="mx-auto flex w-full max-w-reading flex-wrap items-center justify-between gap-3 rounded-card bg-surface px-6 py-4 shadow-card">
      <div className="flex items-center gap-2">
        {/* TODO(logic): like action and count; the button still needs a heart icon */}
        <Button variant="ghost" size="sm">
          پسندیدن
        </Button>
        {/* TODO(logic): bookmark action */}
        <Button variant="ghost" size="icon-sm" aria-label="نشان کردن" title="نشان کردن">
          <Icon name="bookmark" />
        </Button>
      </div>

      <div className="flex items-center gap-2">
        {/* TODO(logic): copy the article link to the clipboard and show a status message */}
        <Button variant="ghost" size="sm" title="کپی پیوند مقاله">
          <Icon name="link" />
          کپی پیوند
        </Button>
        {/* TODO(logic): share with the Web Share API and fall back to the copy-link flow */}
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="اشتراک‌گذاری"
          title="اشتراک‌گذاری"
        >
          <Icon name="share" />
        </Button>
      </div>
    </div>
  );
}
