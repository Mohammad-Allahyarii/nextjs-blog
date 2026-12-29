"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ComponentType, type SVGProps } from "react";

import ThemeToggle from "@/src/components/ui/theme-toggle";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

export type NavbarLink = {
  href: string;
  label: string;
  /** Optional. If omitted, the item renders label-only (no icon slot). */
  icon?: IconComponent;
};

export type DevNavbarProps = {
  links?: NavbarLink[];
  className?: string;
  showThemeToggle?: boolean;
};

/* -------------------------------------------------------------------------- */
/*  Default links                                                             */
/* -------------------------------------------------------------------------- */

const DEFAULT_LINKS: NavbarLink[] = [
  { href: "/", label: "خانه" },
  { href: "/blog", label: "نوشته‌ها" },
  { href: "/dashboard/posts/new", label: "پست جدید" },
  { href: "/dashboard", label: "داشبورد" },
  { href: "/about", label: "درباره" },
];

/* -------------------------------------------------------------------------- */
/*  Nav item                                                                  */
/* -------------------------------------------------------------------------- */

function NavItem({
  link,
  active,
}: {
  link: NavbarLink;
  active: boolean;
}) {
  const Icon = link.icon;

  return (
    <Link
      href={link.href}
      aria-current={active ? "page" : undefined}
      className={[
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-1",
        "rounded-control px-1 py-1.5",
        "text-label leading-none",
        "motion-fast focus-ring",
        active
          ? "text-primary"
          : "text-navbar-foreground hover:text-foreground",
      ].join(" ")}
    >
      {Icon ? (
        <Icon className="h-5 w-5" aria-hidden="true" />
      ) : (
        // <span className="h-5 w-5" aria-hidden="true" />
        <span>#</span>
      )}
      <span className="max-w-full truncate">{link.label}</span>
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/*  Navbar (floating, centered, max-w-max)                                    */
/* -------------------------------------------------------------------------- */

export default function DevNavbar({
  links = DEFAULT_LINKS,
  className = "",
  showThemeToggle = true,
}: DevNavbarProps) {
  const pathname = usePathname();
  const [IsOpenNav, setIsOpenNav] = useState(true)

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  if (!IsOpenNav) {
    return null;
  }

  return (
    <nav
      aria-label="ناوبری اصلی"
      className={[
        "fixed inset-x-0 bottom-0 z-50",
        "mx-auto w-max max-w-[calc(100vw-2rem)]",
        "mb-[calc(1rem+env(safe-area-inset-bottom))]",
        "rounded-chip",
        "border border-border",
        "bg-navbar text-navbar-foreground",
        "shadow-card-hover",
        className,
      ].join(" ")}
    >
      <div className="flex items-center gap-2 px-3 py-2">
        <ul
          role="list"
          className="flex min-w-0 items-stretch gap-1 overflow-x-auto"
        >
          {links.map((link) => (
            <li key={link.href} className="flex min-w-0 shrink-0">
              <NavItem link={link} active={isActive(link.href)} />
            </li>
          ))}
        </ul>
        <button
          type="button"
          aria-label="Close navigation"
          className="flex items-center justify-center rounded-full p-1 hover:bg-muted"
          onClick={() => setIsOpenNav(false)}
        >
          X
        </button>

        {showThemeToggle && <ThemeToggle />}
      </div>
    </nav>
  );
}