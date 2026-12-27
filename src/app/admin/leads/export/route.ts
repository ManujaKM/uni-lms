import { getLeads, leadsToCsv } from "@/lib/leads/queries";

/** CSV download of every lead. getLeads() checks the admin role. */
export async function GET() {
  const csv = leadsToCsv(await getLeads(100_000));
  const date = new Date().toISOString().slice(0, 10);
  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="modulo-leads-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
