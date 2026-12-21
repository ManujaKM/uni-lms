"use client";

import { MenuIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { signOut } from "@/lib/auth/actions";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export type NavUser = { name: string; isAdmin: boolean };

export function MobileNav({ user }: { user: NavUser | null }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const links = [
    ...siteConfig.nav,
    ...(user ? [{ href: "/dashboard", label: "Dashboard" }] : []),
    ...(user?.isAdmin ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon-lg"
            className="md:hidden"
            aria-label="Open menu"
          />
        }
      >
        <MenuIcon />
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>{user ? user.name : siteConfig.name}</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-1 px-4">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={close}
              className="rounded-lg px-3 py-3 text-base font-medium hover:bg-muted"
            >
              {item.label}
            </Link>
          ))}
          {user ? (
            <form action={signOut} className="mt-4">
              <Button
                type="submit"
                variant="outline"
                className="h-11 w-full text-base"
              >
                Log out
              </Button>
            </form>
          ) : (
            <Link
              href="/login"
              onClick={close}
              className={cn(
                buttonVariants({ size: "lg" }),
                "mt-4 h-11 text-base",
              )}
            >
              Login
            </Link>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
