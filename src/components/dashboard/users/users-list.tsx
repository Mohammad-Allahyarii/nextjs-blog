import UsersCardList from "@/src/components/dashboard/users/users-card-list";
import UsersTable from "@/src/components/dashboard/users/users-table";
import type { UserListItem } from "@/src/lib/types/user-management.types";
import { cn } from "@/src/lib/utils/ui.utils";

type UsersListProps = {
  users: UserListItem[];
  className?: string;
};

/** Renders the users table on desktop and the stacked list on small screens. */
export default function UsersList({ users, className }: UsersListProps) {
  return (
    <div className={cn("flex flex-col", className)}>
      <div className="hidden md:block">
        <UsersTable users={users} />
      </div>
      <div className="md:hidden">
        <UsersCardList users={users} />
      </div>
    </div>
  );
}
