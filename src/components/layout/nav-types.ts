export type NavUser = {
  name: string;
  initials: string;
  isAdmin: boolean;
};

/** Signed-in account links (header menu and mobile drawer). */
export function accountLinks(user: NavUser) {
  return [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/dashboard#my-courses", label: "My courses" },
    { href: "/dashboard/profile", label: "Profile" },
    ...(user.isAdmin ? [{ href: "/admin", label: "Admin" }] : []),
  ];
}

/** "Amal Perera" -> "AP", "amal@x.com" -> "A". */
export function initialsOf(name: string) {
  const words = name
    .replace(/@.*/, "")
    .split(/[\s._-]+/)
    .filter(Boolean);
  const letters =
    words.length > 1
      ? words[0][0] + words[words.length - 1][0]
      : (words[0]?.[0] ?? "?");
  return letters.toUpperCase();
}
