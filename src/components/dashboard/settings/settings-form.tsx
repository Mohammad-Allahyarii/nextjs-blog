"use client";

import { useActionState } from "react";
import { updateSiteSettingsAction } from "@/src/app/dashboard/admin/settings/actions";
import { Button } from "@/src/components/common/Button";
import Switch from "@/src/components/ui/switch";
import { useToast } from "@/src/components/ui/toast";
import type { SettingsActionState } from "@/src/lib/types/settings.types";

const INITIAL_STATE: SettingsActionState = { status: "idle" };

type SettingsFormProps = {
  initialRequirePostApproval: boolean;
  initialRequireCommentApproval: boolean;
};

export default function SettingsForm({
  initialRequirePostApproval,
  initialRequireCommentApproval,
}: SettingsFormProps) {
  const { toast } = useToast();

  const [, formAction, pending] = useActionState(
    async (previous: SettingsActionState, formData: FormData) => {
      const result = await updateSiteSettingsAction(previous, formData);

      // "unchanged" is not a failure, so it reports as information.
      if (result.status === "success") {
        toast({ title: result.message, variant: "success" });
      } else if (result.status === "unchanged") {
        toast({ title: result.message, variant: "info" });
      } else if (result.status === "error") {
        toast({ title: result.message, variant: "danger" });
      }

      return result;
    },
    INITIAL_STATE,
  );

  return (
    <form
      action={formAction}
      aria-label="تنظیمات سایت"
      className="flex min-w-0 flex-col gap-4 rounded-card border border-border bg-surface p-card shadow-card"
    >
      <div className="min-w-0 rounded-control border border-border bg-surface-notebook p-card">
        <Switch
          name="requirePostApproval"
          defaultChecked={initialRequirePostApproval}
          label="تأیید مقاله‌ها پیش از انتشار"
          description="اگر روشن باشد، مقاله‌ی کاربران عادی پیش از نمایش عمومی باید تأیید شود. مقاله‌ی ادمین و ویراستار بدون تأیید منتشر می‌شود."
        />
      </div>

      <div className="min-w-0 rounded-control border border-border bg-surface-notebook p-card">
        <Switch
          name="requireCommentApproval"
          defaultChecked={initialRequireCommentApproval}
          label="تأیید دیدگاه‌ها پیش از نمایش"
          description="اگر روشن باشد، دیدگاه کاربران عادی پیش از نمایش عمومی باید تأیید شود. دیدگاه اعضای تیم بلافاصله نمایش داده می‌شود."
        />
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          loading={pending}
          className="w-full md:w-auto"
        >
          ذخیره‌ی تنظیمات
        </Button>
      </div>
    </form>
  );
}
