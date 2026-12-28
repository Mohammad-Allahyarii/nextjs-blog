import { notFound } from "next/navigation";
import { Suspense } from "react";
import UserDetailView from "@/src/components/dashboard/users/user-detail-view";
import PageHeader from "@/src/components/ui/page-header";
import Skeleton from "@/src/components/ui/skeleton";
import { hasPermission, requirePermission } from "@/src/lib/dal";
import { countAdmins, getUserById } from "@/src/lib/db/users";
import { getAvailableUserActions } from "@/src/lib/user-guards";
import { userIdSchema } from "@/src/lib/validations/user-management.schema";

type UserDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default function UserDetailPage({ params }: UserDetailPageProps) {
  return (
    <div className="mx-auto flex w-full max-w-dashboard flex-col gap-section-dashboard px-gutter-dashboard py-6">
      <PageHeader
        title="جزئیات کاربر"
        description="اطلاعات حساب، وضعیت دسترسی و عملیات مدیریتی"
      />
      <Suspense fallback={<UserDetailSkeleton />}>
        <UserDetailContent params={params} />
      </Suspense>
    </div>
  );
}

async function UserDetailContent({ params }: UserDetailPageProps) {
  const session = await requirePermission({ user: ["get"] });

  const { id } = await params;
  const parsedId = userIdSchema.safeParse(id);
  if (!parsedId.success) notFound();

  const user = await getUserById(parsedId.data);
  if (!user) notFound();

  const [adminCount, canBan, canSetRole, canRevokeSessions] = await Promise.all([
    countAdmins(),
    hasPermission({ user: ["ban"] }),
    hasPermission({ user: ["set-role"] }),
    hasPermission({ session: ["revoke"] }),
  ]);

  const viewUser = {
    ...user,
    actions: getAvailableUserActions({
      actor: { id: session.user.id },
      target: { id: user.id, role: user.role, banned: user.banned },
      adminCount,
      abilities: { canBan, canSetRole, canRevokeSessions },
    }),
  };

  return <UserDetailView user={viewUser} />;
}

function UserDetailSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-grid">
      <div className="rounded-card border border-border bg-surface p-card-compact shadow-card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Skeleton className="size-14 shrink-0 rounded-chip" />
          <div className="flex flex-col gap-2 text-start">
            <Skeleton className="h-8 w-40 max-w-full" />
            <Skeleton className="h-6 w-56 max-w-full" />
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-6 w-20 rounded-chip" />
              <Skeleton className="h-6 w-24 rounded-chip" />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-card border border-border bg-surface p-card-compact shadow-card">
        <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
          <Skeleton className="h-7 w-32" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex flex-col gap-0.5">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-6 w-28 max-w-full" />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-card border border-border bg-surface p-card-compact shadow-card">
        <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
          <Skeleton className="h-7 w-20" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-control-md w-24 max-lg:h-control-touch" />
          <Skeleton className="h-control-md w-24 max-lg:h-control-touch" />
          <Skeleton className="h-control-md w-28 max-lg:h-control-touch" />
        </div>
      </div>
    </div>
  );
}
