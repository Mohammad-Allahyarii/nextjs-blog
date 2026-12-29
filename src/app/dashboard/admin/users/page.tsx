import { Suspense } from "react";
import UsersContentSkeleton from "@/src/components/dashboard/users/users-content-skeleton";
import UsersList from "@/src/components/dashboard/users/users-list";
import UsersToolbar from "@/src/components/dashboard/users/users-toolbar";
import UserIcon from "@/src/components/icons/user-icon";
import EmptyState from "@/src/components/ui/empty-state";
import PageHeader from "@/src/components/ui/page-header";
import Pagination from "@/src/components/ui/pagination";
import { USERS_PAGE_SIZE } from "@/src/lib/constants/user-management.constants";
import { hasPermission, requirePermission } from "@/src/lib/dal";
import { countAdmins, listUsers } from "@/src/lib/db/users";
import { getAvailableUserActions } from "@/src/lib/user-guards";
import {
  userListParamsSchema,
  type UserListParams,
} from "@/src/lib/validations/user-management.schema";

type UsersPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const EMPTY_CARD_CLASS = "rounded-none border-0 shadow-none";

// Pagination must carry the filters; `page` only appears when it matters.
function buildHref(params: UserListParams) {
  return (page: number) => {
    const search = new URLSearchParams();

    if (params.q) search.set("q", params.q);
    if (params.role) search.set("role", params.role);
    if (params.status) search.set("status", params.status);
    if (page > 1) search.set("page", String(page));

    const query = search.toString();
    return query ? `?${query}` : "?";
  };
}

const Users = async ({ searchParams }: UsersPageProps) => {
  // Every field falls back to a safe default, so this cannot throw on a
  // hand-written URL.
  const params = userListParamsSchema.parse(await searchParams);

  return (
    <div className="mx-auto flex w-full max-w-dashboard flex-col gap-section-dashboard px-gutter-dashboard py-6">
      <PageHeader
        title="کاربران"
        description="مدیریت نقش‌ها، وضعیت دسترسی و نشست‌های کاربران سامانه"
      />
      <Suspense
        fallback={<UsersContentSkeleton />}
        key={JSON.stringify(params)}
      >
        <UsersContent params={params} />
      </Suspense>
    </div>
  );
};

async function UsersContent({ params }: { params: UserListParams }) {
  // Layouts are not re-run on client navigation, so the page checks its own
  // permission as well.
  const session = await requirePermission({ user: ["list"] });

  const [result, adminCount, canBan, canSetRole, canRevokeSessions] =
    await Promise.all([
      listUsers(params),
      countAdmins(),
      hasPermission({ user: ["ban"] }),
      hasPermission({ user: ["set-role"] }),
      hasPermission({ session: ["revoke"] }),
    ]);

  const users = result.users.map((user) => ({
    ...user,
    actions: getAvailableUserActions({
      actor: { id: session.user.id },
      target: { id: user.id, role: user.role, banned: user.banned },
      adminCount,
      abilities: { canBan, canSetRole, canRevokeSessions },
    }),
  }));

  return (
    <section
      aria-label="فهرست کاربران"
      className="overflow-hidden rounded-card border border-border bg-surface shadow-card"
    >
      <div className="border-b border-border bg-surface-notebook px-card py-3">
        <UsersToolbar
          action="/dashboard/admin/users"
          defaultValues={{
            q: params.q,
            role: params.role,
            status: params.status,
          }}
        />
      </div>

      {users.length === 0 ? (
        <EmptyState
          icon={<UserIcon className="size-6" />}
          title="کاربری پیدا نشد"
          description="عبارت جستجو یا فیلترها را تغییر دهید و دوباره تلاش کنید."
          className={EMPTY_CARD_CLASS}
        />
      ) : (
        <UsersList users={users} />
      )}

      {result.total > 0 ? (
        <Pagination
          page={result.page}
          pageCount={result.pageCount}
          total={result.total}
          pageSize={USERS_PAGE_SIZE}
          itemLabel="کاربر"
          label="صفحه‌بندی کاربران"
          getHref={buildHref(params)}
          className="border-t border-border px-card py-4"
        />
      ) : null}
    </section>
  );
}

export default Users;
