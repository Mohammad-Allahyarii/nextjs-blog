import UserRoleBadge from "@/src/components/dashboard/users/user-role-badge";
import UserRowActions from "@/src/components/dashboard/users/user-row-actions";
import UserStatusBadge from "@/src/components/dashboard/users/user-status-badge";
import Avatar from "@/src/components/ui/avatar";
import type { UserListItem } from "@/src/lib/types/user-management.types";
import { formatDate } from "@/src/lib/utils/format-date";
import { cn } from "@/src/lib/utils/ui.utils";

type UsersCardListProps = {
  users: UserListItem[];
  className?: string;
};

/** Stacked rows inside the list card for small screens. */
export default function UsersCardList({ users, className }: UsersCardListProps) {
  return (
    <ul className={cn("flex flex-col divide-y divide-rule-line", className)}>
      {users.map((user) => (
        <li key={user.id}>
          <article className="flex flex-col gap-3 p-4">
            <div className="flex min-w-0 items-start justify-between gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <Avatar name={user.name} src={user.image} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <p
                    title={user.name}
                    className="truncate text-label-md text-foreground"
                  >
                    {user.name}
                  </p>
                  <p
                    dir="ltr"
                    title={user.email}
                    className="truncate text-start text-label-sm text-subtle-foreground"
                  >
                    {user.email}
                  </p>
                </div>
              </div>
              <UserRowActions user={user} className="shrink-0" />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <UserRoleBadge role={user.role} />
              <UserStatusBadge
                banned={user.banned}
                banExpires={user.banExpires}
              />
              <time
                dateTime={user.createdAt}
                className="ms-auto text-label-sm text-subtle-foreground tabular-nums"
              >
                {formatDate(user.createdAt)}
              </time>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
