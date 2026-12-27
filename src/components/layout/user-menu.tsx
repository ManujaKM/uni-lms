"use client";

import { Menu } from "@base-ui/react/menu";
import { ChevronDown, Loader2Icon, LogOut } from "lucide-react";
import Link from "next/link";
import { useTransition } from "react";

import { signOut } from "@/lib/auth/actions";
import { cn } from "@/lib/utils";

import { accountLinks, type NavUser } from "./nav-types";

const itemClass =
  "flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-lg px-4 text-base font-medium text-foreground outline-none select-none data-highlighted:bg-primary-soft data-highlighted:text-primary-hover";

/** Desktop account menu: initials avatar with a dropdown. */
export function UserMenu({ user }: { user: NavUser }) {
  const [pending, startTransition] = useTransition();
  const logOut = () =>
    startTransition(async () => {
      await signOut();
      window.location.replace("/");
    });

  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label="Account menu"
        className="group flex h-11 items-center gap-2 rounded-full pr-2 pl-1 transition-colors outline-none hover:bg-primary-soft focus-visible:ring-3 focus-visible:ring-primary/40 data-popup-open:bg-primary-soft on-hero:hover:bg-white/10 on-hero:data-popup-open:bg-white/10"
      >
        <span
          aria-hidden
          className="flex size-9 items-center justify-center rounded-full bg-primary font-heading text-sm font-bold text-primary-foreground"
        >
          {user.initials}
        </span>
        <span className="sr-only" data-testid="header-user-name">
          {user.name}
        </span>
        <ChevronDown
          aria-hidden
          className="size-4 text-muted-foreground transition-transform group-data-popup-open:rotate-180 on-hero:text-white"
        />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={8} align="end" className="z-50">
          <Menu.Popup
            className={cn(
              "w-60 origin-(--transform-origin) rounded-card border bg-surface p-2 shadow-lift outline-none",
              "transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0",
            )}
          >
            <div className="border-b px-4 pt-2 pb-4">
              <p className="truncate text-base font-semibold text-foreground">
                {user.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {user.isAdmin ? "Admin" : "Student"}
              </p>
            </div>
            <div className="pt-2">
              {accountLinks(user).map((item) => (
                <Menu.LinkItem
                  key={item.href}
                  render={<Link href={item.href} />}
                  className={itemClass}
                >
                  {item.label}
                </Menu.LinkItem>
              ))}
              <Menu.Separator className="my-2 h-px bg-border" />
              <Menu.Item
                className={itemClass}
                closeOnClick={false}
                disabled={pending}
                onClick={logOut}
              >
                {pending ? (
                  <Loader2Icon aria-hidden className="size-4 animate-spin" />
                ) : (
                  <LogOut aria-hidden className="size-4" />
                )}
                Log out
              </Menu.Item>
            </div>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
