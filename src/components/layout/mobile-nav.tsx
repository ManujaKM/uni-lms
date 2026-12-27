"use client";

import { ArrowRight, ChevronDown, MenuIcon } from "lucide-react";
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
import { ThemeToggle } from "@/components/theme/theme-toggle";
import type { MenuGroup } from "@/lib/courses/menu";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

import { accountLinks, type NavUser } from "./nav-types";

const linkClass =
  "flex min-h-12 items-center rounded-lg px-4 text-base font-medium text-foreground hover:bg-primary-soft hover:text-primary-hover";

export function MobileNav({
  user,
  groups,
}: {
  user: NavUser | null;
  groups: MenuGroup[];
}) {
  const [open, setOpen] = useState(false);
  const [coursesOpen, setCoursesOpen] = useState(false);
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
        <SheetHeader className="border-b px-6 py-4">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <Logo />
        </SheetHeader>
        <nav
          aria-label="Main"
          className="flex flex-col gap-1 overflow-y-auto px-4"
        >
          {siteConfig.nav.map((item) =>
            item.href === "/courses" ? (
              <div key={item.href}>
                {/* Accordion: courses by year · semester. */}
                <button
                  type="button"
                  aria-expanded={coursesOpen}
                  aria-controls="mobile-courses"
                  onClick={() => setCoursesOpen((o) => !o)}
                  className={cn(linkClass, "w-full justify-between")}
                >
                  {item.label}
                  <ChevronDown
                    aria-hidden
                    className={cn(
                      "size-5 text-muted-foreground transition-transform duration-200",
                      coursesOpen && "rotate-180",
                    )}
                  />
                </button>
                <div
                  id="mobile-courses"
                  hidden={!coursesOpen}
                  className="mt-1 mb-2 flex flex-col gap-4 rounded-lg bg-muted p-4"
                >
                  {groups.map((g) => (
                    <div key={g.key}>
                      <p className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
                        {g.label}
                      </p>
                      <ul className="mt-1 flex flex-col">
                        {g.items.map((c) => (
                          <li key={c.href}>
                            <Link
                              href={c.href}
                              onClick={close}
                              className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-base hover:bg-primary-soft"
                            >
                              <span className="shrink-0 text-sm font-semibold text-primary">
                                {c.code ?? c.university}
                              </span>
                              <span className="truncate text-foreground">
                                {c.title}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  <Link
                    href="/courses"
                    onClick={close}
                    className="inline-flex min-h-11 items-center gap-2 px-2 font-semibold text-primary"
                  >
                    View all courses
                    <ArrowRight aria-hidden className="size-5" />
                  </Link>
                </div>
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                onClick={close}
                className={linkClass}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>
        <div className="px-4 pt-4">
          <p className="mb-2 px-2 text-sm font-semibold text-muted-foreground">
            Theme
          </p>
          <ThemeToggle />
        </div>

        <div className="mt-auto border-t px-4 pt-4 pb-6">
          {user ? (
            <>
              <div className="flex items-center gap-4 px-4 pb-4">
                <span
                  aria-hidden
                  className="flex size-10 items-center justify-center rounded-full bg-primary font-heading text-sm font-bold text-primary-foreground"
                >
                  {user.initials}
                </span>
                <span className="truncate font-semibold text-foreground">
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
              <LogoutButton className="mt-4 h-12 w-full text-base" />
            </>
          ) : (
            <div className="flex flex-col gap-2 px-2">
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
