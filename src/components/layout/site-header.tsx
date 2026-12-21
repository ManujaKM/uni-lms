import Link from "next/link";
import { Suspense } from "react";

import { Logo } from "@/components/layout/logo";
import { MobileNav, type NavUser } from "@/components/layout/mobile-nav";
import { Button, buttonVariants } from "@/components/ui/button";
import { signOut } from "@/lib/auth/actions";
import { getAuthUser, getProfile } from "@/lib/auth/session";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-backdrop-filter:bg-background/70">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <div className="flex items-center gap-6">
          <nav className="hidden items-center gap-6 md:flex">
            {siteConfig.nav.map((item) => (
              <NavLink key={item.href} href={item.href}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          {/* Reads the session cookie, so it streams in at request time. */}
          <Suspense fallback={<div className="h-8 w-20" aria-hidden />}>
            <HeaderAuth />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

async function HeaderAuth() {
  const user = await getAuthUser();
  const profile = user ? await getProfile() : null;
  const navUser: NavUser | null = user
    ? {
        name: profile?.full_name || user.email || "My account",
        isAdmin: profile?.role === "admin",
      }
    : null;

  return (
    <>
      <div className="hidden items-center gap-6 md:flex">
        {navUser ? (
          <>
            <NavLink href="/dashboard">Dashboard</NavLink>
            {navUser.isAdmin && <NavLink href="/admin">Admin</NavLink>}
            <span
              className="max-w-40 truncate text-sm font-medium"
              data-testid="header-user-name"
            >
              {navUser.name}
            </span>
            <form action={signOut}>
              <Button type="submit" variant="outline">
                Log out
              </Button>
            </form>
          </>
        ) : (
          <Link href="/login" className={buttonVariants()}>
            Login
          </Link>
        )}
      </div>
      {/* Keyed by auth state so the menu closes after logging in or out. */}
      <MobileNav key={user?.id ?? "guest"} user={navUser} />
    </>
  );
}

function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}
