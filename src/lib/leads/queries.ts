import "server-only";

import { requireAdmin } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export type Lead = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  university: string;
  resource: string;
  created_at: string;
};

/** Newest first. Admin only (RLS also limits reads to admins). */
export async function getLeads(limit = 1000): Promise<Lead[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("leads")
    .select("id, name, phone, email, university, resource, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Failed to load leads: ${error.message}`);
  return data;
}

/** One CSV cell: quoted, and formula-looking values made inert for spreadsheets. */
function cell(value: string | null) {
  let v = value ?? "";
  if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`;
  return `"${v.replace(/"/g, '""')}"`;
}

export function leadsToCsv(leads: Lead[]) {
  const header = [
    "Date (UTC)",
    "Name",
    "WhatsApp",
    "Email",
    "University",
    "Resource",
  ];
  const rows = leads.map((l) =>
    [l.created_at, l.name, l.phone, l.email, l.university, l.resource]
      .map(cell)
      .join(","),
  );
  return [header.map(cell).join(","), ...rows].join("\r\n");
}
