"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { MenuGroup } from "@/lib/courses/menu";
import { siteConfig } from "@/lib/site";

import { CoursesMenu } from "./courses-menu";
import { navLinkClass } from "./nav-styles";

function isActive(pathname: string, href: string) {
  if (href.includes("#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Desktop links. `pathname` is null in the prerendered fallback. */
export function NavLinks({
  groups,
  pathname,
}: {
  groups: MenuGroup[];
  pathname: string | null;
}) {
  return (
    <>
      {siteConfig.nav.map((item) =>
        item.href === "/courses" ? (
          <CoursesMenu
            key={item.href}
            groups={groups}
            active={pathname ? isActive(pathname, item.href) : false}
          />
        ) : (
          <Link
            key={item.href}
            href={item.href}
            data-active={
              pathname && isActive(pathname, item.href) ? "" : undefined
            }
            aria-current={
              pathname && isActive(pathname, item.href) ? "page" : undefined
            }
            className={navLinkClass}
          >
            {item.label}
          </Link>
        ),
      )}
    </>
  );
}

export function ActiveNavLinks({ groups }: { groups: MenuGroup[] }) {
  const pathname = usePathname();
  return <NavLinks groups={groups} pathname={pathname} />;
}
