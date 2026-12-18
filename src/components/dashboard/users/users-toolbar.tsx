import { ButtonLink } from "@/src/components/common/Button";
import FilterSubmitButton from "@/src/components/common/filter-submit-button";
import FilterBar from "@/src/components/ui/filter-bar";
import FilterForm from "@/src/components/ui/filter-form";
import SearchBox from "@/src/components/ui/search-box";
import Select, { type SelectOption } from "@/src/components/ui/select";
import { ROLES } from "@/src/lib/permissions";
import { roleLabels } from "@/src/lib/types/user.types";

const roleOptions: SelectOption[] = ROLES.map((role) => ({
  value: role,
  label: roleLabels[role],
}));

const statusOptions: SelectOption[] = [
  { value: "", label: "همه" },
  { value: "active", label: "فعال" },
  { value: "banned", label: "بن‌شده" },
];

type UsersToolbarProps = {
  /** Path of the page that renders this toolbar. */
  action: string;
  defaultValues: { q?: string; role?: string; status?: string };
  className?: string;
};

export default function UsersToolbar({
  action,
  defaultValues,
  className,
}: UsersToolbarProps) {
  const { q = "", role = "", status = "" } = defaultValues;

  const hasActiveFilters = Boolean(q || role || status);

  return (
    <FilterForm
      action={action}
      stateKey={JSON.stringify([q, role, status])}
      className={className}
    >
      <FilterBar
        search={
          <SearchBox
            name="q"
            label="جستجوی کاربر"
            hideLabel
            placeholder="جستجو با نام یا ایمیل..."
            defaultValue={q}
          />
        }
        fields={
          <>
            <Select
              name="role"
              label="نقش"
              hideLabel
              defaultValue={role}
              options={[{ value: "", label: "همه نقش‌ها" }, ...roleOptions]}
              className="md:w-44"
            />
            <Select
              name="status"
              label="وضعیت"
              hideLabel
              defaultValue={status}
              options={statusOptions}
              className="md:w-36"
            />
          </>
        }
        actions={
          <>
            <FilterSubmitButton variant="secondary">
              اعمال فیلتر
            </FilterSubmitButton>
            {hasActiveFilters ? (
              <ButtonLink href={action}>پاک کردن فیلترها</ButtonLink>
            ) : null}
          </>
        }
      />
    </FilterForm>
  );
}
