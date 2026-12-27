import Link from "next/link";
import { Suspense } from "react";

import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import { ThemeMenu } from "@/components/theme/theme-menu";
import { getAuthUser, getProfile } from "@/lib/auth/session";
import { courseMenuGroups, type MenuGroup } from "@/lib/courses/menu";
import { getPublishedCourses } from "@/lib/courses/queries";
import { cn } from "@/lib/utils";

import { HeaderShell } from "./header-shell";
import { ActiveNavLinks, NavLinks } from "./nav-links";
import { MobileNav } from "./mobile-nav";
import { initialsOf, type NavUser } from "./nav-types";
import { UserMenu } from "./user-menu";

/** Course data is cached ("use cache"), so the header prerenders. */
export async function SiteHeader() {
  const groups = courseMenuGroups(await getPublishedCourses());
  return (
    <HeaderShell>
      <div className="mx-auto flex h-16 max-w-page items-center justify-between gap-4 px-4 sm:px-6">
        <Logo href="/" overlayAware className="min-h-11" />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {/* The current page is known at request time; the prerendered
              links show no active state until then. */}
          <Suspense fallback={<NavLinks groups={groups} pathname={null} />}>
            <ActiveNavLinks groups={groups} />
          </Suspense>
        </nav>
        {/* Reads the session cookie, so it streams in at request time. */}
        <Suspense fallback={<div className="h-11 w-11 md:w-64" aria-hidden />}>
          <HeaderAuth groups={groups} />
        </Suspense>
      </div>
    </HeaderShell>
  );
}

async function HeaderAuth({ groups }: { groups: MenuGroup[] }) {
  const user = await getAuthUser();
  const profile = user ? await getProfile() : null;
  const name = profile?.full_name || user?.email || "My account";
  const navUser: NavUser | null = user
    ? { name, initials: initialsOf(name), isAdmin: profile?.role === "admin" }
    : null;

  return (
    <div className="flex items-center gap-2">
      <div className="hidden items-center gap-2 md:flex">
        <ThemeMenu />
        {navUser ? (
          <UserMenu user={navUser} />
        ) : (
          <>
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: "ghost" }),
                "on-hero:text-white on-hero:hover:bg-white/10 on-hero:hover:text-white",
              )}
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className={cn(
                buttonVariants(),
                "px-6 on-hero:bg-white on-hero:text-navy-deep on-hero:hover:bg-white/90",
              )}
            >
              Get started
            </Link>
          </>
        )}
      </div>
      {/* Keyed by auth state so the menu closes after logging in or out. */}
      <MobileNav key={user?.id ?? "guest"} user={navUser} groups={groups} />
    </div>
  );
}
