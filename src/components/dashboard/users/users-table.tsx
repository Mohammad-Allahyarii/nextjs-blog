import UserRoleBadge from "@/src/components/dashboard/users/user-role-badge";
import UserRowActions from "@/src/components/dashboard/users/user-row-actions";
import UserStatusBadge from "@/src/components/dashboard/users/user-status-badge";
import Avatar from "@/src/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import type { UserListItem } from "@/src/lib/types/user-management.types";
import { formatDate } from "@/src/lib/utils/format-date";
import { cn } from "@/src/lib/utils/ui.utils";

type UsersTableProps = {
  users: UserListItem[];
  className?: string;
};

export default function UsersTable({ users, className }: UsersTableProps) {
  return (
    <Table
      caption="فهرست کاربران"
      className={cn("table-fixed min-w-3xl", className)}
    >
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>کاربر</TableHead>
          <TableHead className="w-44 whitespace-nowrap">نقش</TableHead>
          <TableHead className="w-28 whitespace-nowrap">وضعیت</TableHead>
          <TableHead className="w-32 whitespace-nowrap">تاریخ عضویت</TableHead>
          <TableHead className="w-20 whitespace-nowrap text-end">
            عملیات
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user.id}>
            <TableCell>
              <div className="flex min-w-0 items-center gap-3">
                <Avatar name={user.name} src={user.image} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span
                    title={user.name}
                    className="truncate text-label-md text-foreground"
                  >
                    {user.name}
                  </span>
                  <span
                    dir="ltr"
                    title={user.email}
                    className="truncate text-start text-label-sm text-subtle-foreground"
                  >
                    {user.email}
                  </span>
                </div>
              </div>
            </TableCell>
            <TableCell>
              <UserRoleBadge role={user.role} />
            </TableCell>
            <TableCell>
              <UserStatusBadge
                banned={user.banned}
                banExpires={user.banExpires}
              />
            </TableCell>
            <TableCell>
              <time
                dateTime={user.createdAt}
                className="whitespace-nowrap text-body-sm text-muted-foreground tabular-nums"
              >
                {formatDate(user.createdAt)}
              </time>
            </TableCell>
            <TableCell className="text-end">
              <div className="flex justify-end">
                <UserRowActions user={user} />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
