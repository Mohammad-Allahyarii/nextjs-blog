import UserRoleBadge from "@/src/components/dashboard/users/user-role-badge";
import type { Role } from "@/src/lib/permissions";

// Google is the only sign-in provider of the app.
const SIGN_IN_METHOD = "حساب گوگل";

type ProfileAccountCardProps = {
  email: string;
  role: Role;
};

/** Read-only account facts. Nothing here can be changed on this page. */
export default function ProfileAccountCard({
  email,
  role,
}: ProfileAccountCardProps) {
  return (
    <section
      aria-labelledby="account-settings-title"
      className="flex w-full min-w-0 flex-col gap-4 rounded-card border border-border bg-surface p-card shadow-card"
    >
      <div className="flex min-w-0 flex-col gap-1 border-b border-rule-line pb-3 text-start">
        <h2 id="account-settings-title" className="text-title-lg text-foreground">
          اطلاعات حساب
        </h2>
        <p className="break-words text-body-sm text-muted-foreground">
          این اطلاعات در اینجا قابل تغییر نیستند.
        </p>
      </div>

      <dl className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-1">
          <dt className="text-label-sm text-subtle-foreground">ایمیل</dt>
          <dd
            dir="ltr"
            title={email}
            className="min-w-0 break-all text-start text-body-sm text-foreground"
          >
            {email}
          </dd>
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <dt className="text-label-sm text-subtle-foreground">روش ورود</dt>
          <dd className="text-body-sm text-foreground">{SIGN_IN_METHOD}</dd>
        </div>
        <div className="flex min-w-0 flex-col items-start gap-1">
          <dt className="text-label-sm text-subtle-foreground">نقش</dt>
          <dd>
            <UserRoleBadge role={role} />
          </dd>
        </div>
      </dl>
    </section>
  );
}
