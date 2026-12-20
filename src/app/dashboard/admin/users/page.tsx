import UsersList from "@/src/components/dashboard/users/users-list";
import UsersToolbar from "@/src/components/dashboard/users/users-toolbar";
import PageHeader from "@/src/components/ui/page-header";
import Pagination from "@/src/components/ui/pagination";
import Skeleton from "@/src/components/ui/skeleton";
import { USERS_PAGE_SIZE } from "@/src/lib/constants/user-management.constants";
import { hasPermission, requirePermission } from "@/src/lib/dal";
import { countAdmins, listUsers } from "@/src/lib/db/users";
import { getAvailableUserActions } from "@/src/lib/user-guards";
import {
  userListParamsSchema,
  type UserListParams,
} from "@/src/lib/validations/user-management.schema";
import { Suspense } from "react";

type UsersPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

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

const UsersListSkeleton = () => {
  return (
    <div aria-busy="true" className="flex flex-col gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  );
};

const Users = async ({ searchParams }: UsersPageProps) => {
  // Every field falls back to a safe default, so this cannot throw on a
  // hand-written URL.
  const params = userListParamsSchema.parse(await searchParams);

  return (
    <div className="flex flex-col gap-section-dashboard px-gutter py-section-dashboard">
      <PageHeader
        title="کاربران"
        description="مدیریت نقش‌ها، وضعیت دسترسی و نشست‌های کاربران سامانه"
      />
      <UsersToolbar
        action="/dashboard/admin/users"
        defaultValues={{
          q: params.q,
          role: params.role,
          status: params.status,
        }}
      />
      <Suspense
        fallback={<UsersListSkeleton />}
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
    <>
      <UsersList users={users} />
      <Pagination
        page={result.page}
        pageCount={result.pageCount}
        total={result.total}
        pageSize={USERS_PAGE_SIZE}
        itemLabel="کاربر"
        getHref={buildHref(params)}
      />
    </>
  );
}

export default Users;
