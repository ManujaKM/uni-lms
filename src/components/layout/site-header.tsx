import Link from "next/link";
import { Suspense } from "react";

import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import { getAuthUser, getProfile } from "@/lib/auth/session";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

import { HeaderShell } from "./header-shell";
import { MobileNav } from "./mobile-nav";
import { initialsOf, type NavUser } from "./nav-types";
import { UserMenu } from "./user-menu";

export function SiteHeader() {
  return (
    <HeaderShell>
      <div className="mx-auto flex h-16 max-w-page items-center justify-between gap-4 px-4 sm:px-6">
        <Logo href="/" overlayAware className="min-h-11" />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {siteConfig.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3.5 py-2.5 text-[15px] font-medium text-muted-foreground transition-colors duration-150 hover:bg-primary-soft hover:text-primary-hover on-hero:text-white/90 on-hero:hover:bg-white/10 on-hero:hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        {/* Reads the session cookie, so it streams in at request time. */}
        <Suspense fallback={<div className="h-11 w-11 md:w-56" aria-hidden />}>
          <HeaderAuth />
        </Suspense>
      </div>
    </HeaderShell>
  );
}

async function HeaderAuth() {
  const user = await getAuthUser();
  const profile = user ? await getProfile() : null;
  const name = profile?.full_name || user?.email || "My account";
  const navUser: NavUser | null = user
    ? { name, initials: initialsOf(name), isAdmin: profile?.role === "admin" }
    : null;

  return (
    <div className="flex items-center gap-2">
      <div className="hidden items-center gap-2 md:flex">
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
                "px-5 on-hero:bg-white on-hero:text-primary-hover on-hero:hover:bg-primary-soft",
              )}
            >
              Get started
            </Link>
          </>
        )}
      </div>
      {/* Keyed by auth state so the menu closes after logging in or out. */}
      <MobileNav key={user?.id ?? "guest"} user={navUser} />
    </div>
  );
}
