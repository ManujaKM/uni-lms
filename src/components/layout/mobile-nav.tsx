"use client";

import { MenuIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Logo } from "@/components/brand/logo";
import { LogoutButton } from "@/components/auth/logout-button";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

import { accountLinks, type NavUser } from "./nav-types";

const linkClass =
  "flex min-h-12 items-center rounded-lg px-3 text-base font-medium text-ink hover:bg-primary-soft hover:text-primary-hover";

export function MobileNav({ user }: { user: NavUser | null }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden on-hero:text-white on-hero:hover:bg-white/10 on-hero:hover:text-white"
            aria-label="Open menu"
          />
        }
      >
        <MenuIcon className="size-6" />
      </SheetTrigger>
      <SheetContent side="right" className="w-[86%] bg-surface">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <Logo />
        </SheetHeader>
        <nav aria-label="Main" className="flex flex-col gap-1 px-3">
          {siteConfig.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={close}
              className={linkClass}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto border-t px-3 pt-3 pb-6">
          {user ? (
            <>
              <div className="flex items-center gap-3 px-3 pb-3">
                <span
                  aria-hidden
                  className="flex size-10 items-center justify-center rounded-full bg-primary font-heading text-sm font-bold text-white"
                >
                  {user.initials}
                </span>
                <span className="truncate font-semibold text-ink">
                  {user.name}
                </span>
              </div>
              <nav aria-label="Account" className="flex flex-col gap-1">
                {accountLinks(user).map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={close}
                    className={linkClass}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <LogoutButton className="mt-3 h-12 w-full text-base" />
            </>
          ) : (
            <div className="flex flex-col gap-2.5 px-2">
              <Link
                href="/signup"
                onClick={close}
                className={cn(buttonVariants({ size: "lg" }), "w-full")}
              >
                Get started
              </Link>
              <Link
                href="/login"
                onClick={close}
                className={cn(
                  buttonVariants({ variant: "secondary", size: "lg" }),
                  "w-full",
                )}
              >
                Log in
              </Link>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
