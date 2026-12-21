"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/courses", label: "Courses" },
  { href: "/admin/payments", label: "Payments" },
];

export function AdminNav() {
  return <AdminNavLinks pathname={usePathname()} />;
}

/** Also rendered on its own (no active tab) as the Suspense fallback. */
export function AdminNavLinks({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Admin" className="flex items-center gap-1 border-b pb-3">
      <span className="mr-3 rounded-md bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">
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
