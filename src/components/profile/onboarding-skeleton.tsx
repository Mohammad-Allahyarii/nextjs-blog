import AuthCard from "@/src/components/auth/auth-card";
import ProfileFormSkeleton from "@/src/components/profile/profile-form-skeleton";
import Skeleton from "@/src/components/ui/skeleton";

/** Mirrors the onboarding card: the header block and the profile form. */
export default function OnboardingSkeleton() {
  return (
    <AuthCard>
      <div aria-busy="true" className="flex flex-col">
        <div className="mb-6 flex flex-col gap-1 text-start md:mb-7">
          <Skeleton className="h-7 w-40 max-w-full" />
          <div className="flex flex-col gap-1">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-2/3" />
          </div>
        </div>
        <ProfileFormSkeleton />
      </div>
    </AuthCard>
  );
}
