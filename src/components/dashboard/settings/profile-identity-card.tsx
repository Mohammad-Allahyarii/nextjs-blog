"use client";

import { AnimatePresence, m, useReducedMotion } from "motion/react";

import UserRoleBadge from "@/src/components/dashboard/users/user-role-badge";
import Avatar from "@/src/components/ui/avatar";
import type { Role } from "@/src/lib/permissions";

const RULE_LINES = [0, 1, 2, 3, 4];

type ProfileIdentityCardProps = {
  /** Live display name, so the card follows the name fields while typing. */
  name: string;
  email: string;
  role: Role;
  /** The image to preview: a selected file, the saved image, or null. */
  image: string | null;
};

/**
 * Live preview of the writer identity: a notebook top band, the large avatar,
 * the name, role and email, then the small byline used next to posts.
 */
export default function ProfileIdentityCard({
  name,
  email,
  role,
  image,
}: ProfileIdentityCardProps) {
  const reduceMotion = useReducedMotion();
  // The key changes only with the image, so the initials do not fade on typing.
  const avatarKey = image ?? "fallback";

  return (
    <section
      aria-labelledby="profile-identity-name"
      className="rounded-card border border-border bg-surface shadow-card"
    >
      {/* Notebook paper band: rules and a margin line, decorative only. */}
      <div
        aria-hidden="true"
        className="relative h-24 overflow-hidden rounded-t-card border-b border-border bg-surface-notebook"
      >
        <span className="pointer-events-none absolute inset-0 flex flex-col justify-evenly py-4">
          {RULE_LINES.map((line) => (
            <span key={line} className="block h-px w-full bg-rule-line" />
          ))}
        </span>
        <span className="pointer-events-none absolute inset-y-0 start-10 w-px bg-margin-rule opacity-55" />
      </div>

      <div className="flex min-w-0 flex-col gap-4 p-card">
        {/* The avatar overlaps the bottom of the band. */}
        <div className="relative -mt-16 size-24 shrink-0">
          <AnimatePresence initial={false}>
            <m.span
              key={avatarKey}
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 0.2, ease: "easeOut" }
              }
              className="absolute inset-0 block"
            >
              <Avatar
                name={name}
                src={image}
                size="lg"
                className="size-24 min-h-24 min-w-24 border-2 border-surface text-headline-md"
              />
            </m.span>
          </AnimatePresence>
        </div>

        <div className="flex min-w-0 flex-col gap-1">
          <h2
            id="profile-identity-name"
            dir="auto"
            className="break-words text-headline-sm text-foreground"
          >
            {name}
          </h2>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <UserRoleBadge role={role} />
            <span
              dir="ltr"
              title={email}
              className="min-w-0 truncate text-body-sm text-muted-foreground"
            >
              {email}
            </span>
          </div>
        </div>

        <div className="min-w-0 border-t border-rule-line pt-4">
          <div className="flex min-w-0 flex-col gap-2">
            <p className="text-label-sm text-subtle-foreground">
              نمای شما در وبلاگ
            </p>
            <div className="flex min-w-0 items-center gap-2.5 rounded-control border border-rule-line bg-surface-notebook px-3 py-2">
              <Avatar name={name} src={image} size="sm" />
              <span
                dir="auto"
                title={name}
                className="min-w-0 truncate text-label-md text-foreground"
              >
                {name}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
