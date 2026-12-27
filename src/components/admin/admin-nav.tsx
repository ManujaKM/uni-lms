"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/courses", label: "Courses" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/announcements", label: "Announcements" },
  { href: "/admin/leads", label: "Leads" },
  { href: "/admin/settings", label: "Home page" },
];

export function AdminNav() {
  return <AdminNavLinks pathname={usePathname()} />;
}

/** Also rendered on its own (no active tab) as the Suspense fallback. */
export function AdminNavLinks({ pathname }: { pathname: string }) {
  return (
    <nav
      aria-label="Admin"
      className="-mx-4 flex items-center gap-1 overflow-x-auto border-b px-4 pb-3 whitespace-nowrap sm:mx-0 sm:px-0"
    >
      <span className="mr-3 shrink-0 rounded-md bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">
        Admin
      </span>
      {LINKS.map((link) => {
        const active = link.exact
          ? pathname === link.href
          : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium",
              active
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
