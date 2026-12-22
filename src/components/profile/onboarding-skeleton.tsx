import AuthCard from "@/src/components/auth/auth-card";
import ProfileFormSkeleton from "@/src/components/profile/profile-form-skeleton";
import Skeleton from "@/src/components/ui/skeleton";

const PROGRESS_PILLS = [0, 1];
const PROGRESS_SEGMENTS = [0, 1];

/** Mirrors the onboarding card: two-step progress, heading and name form. */
export default function OnboardingSkeleton() {
  return (
    <AuthCard size="wide">
      <div aria-busy="true" className="flex flex-col gap-6 md:gap-8">
        <p className="sr-only">در حال بارگذاری فرم تکمیل حساب</p>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Skeleton className="h-5 w-24" />
            <div className="flex flex-wrap items-center gap-1.5">
              {PROGRESS_PILLS.map((key) => (
                <Skeleton key={key} className="h-9 w-24 rounded-chip" />
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {PROGRESS_SEGMENTS.map((key) => (
              <Skeleton key={key} className="h-1.5 w-full rounded-chip" />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-56 max-w-full" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-2/3" />
        </div>

        <ProfileFormSkeleton />
      </div>
    </AuthCard>
  );
}
