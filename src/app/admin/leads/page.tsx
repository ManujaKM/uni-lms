import { Download } from "lucide-react";
import type { Metadata } from "next";

import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTime } from "@/lib/courses/format";
import { getLeads } from "@/lib/leads/queries";

export const metadata: Metadata = { title: "Leads · Admin" };

const SHOWN = 200;

export default async function AdminLeadsPage() {
  const leads = await getLeads(SHOWN);
  return (
    <div className="grid gap-6 pt-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Leads
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            People who asked for the free resource on the home page (newest
            first{leads.length === SHOWN ? `, latest ${SHOWN} shown` : ""}).
            They agreed to be contacted on WhatsApp.
          </p>
        </div>
        {leads.length > 0 && (
          // A plain link: the browser downloads the file.
          <a
            href="/admin/leads/export"
            className={buttonVariants({ variant: "secondary" })}
          >
            <Download aria-hidden />
            Export CSV
          </a>
        )}
      </div>
      {leads.length === 0 ? (
        <EmptyState
          title="No leads yet"
          description="They appear here when someone asks for the free resource. Set its PDF link at Admin → Home page."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="bg-muted/60 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <tr>
                <th scope="col" className="px-4 py-3">
                  Date
                </th>
                <th scope="col" className="px-4 py-3">
                  Name
                </th>
                <th scope="col" className="px-4 py-3">
                  WhatsApp
                </th>
                <th scope="col" className="px-4 py-3">
                  University
                </th>
                <th scope="col" className="px-4 py-3">
                  Email
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {leads.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                    {formatDateTime(l.created_at)}
                  </td>
                  <td className="px-4 py-3 font-medium text-foreground">
                    {l.name}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <a
                      href={`https://wa.me/${l.phone.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline underline-offset-2"
                    >
                      {l.phone}
                    </a>
                  </td>
                  <td className="px-4 py-3">{l.university}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {l.email ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
