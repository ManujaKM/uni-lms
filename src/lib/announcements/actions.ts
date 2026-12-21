"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import type { AdminFormState } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

import { announcementSchema } from "./validation";

/* Every action starts with requireAdmin(); RLS (admin-only writes) backs it up. */

function str(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
}

const idSchema = z.uuid();

export async function saveAnnouncement(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const values = {
    audience: str(formData, "audience"),
    title: str(formData, "title"),
    message: str(formData, "message"),
  };
  const parsed = announcementSchema.safeParse(values);
  if (!parsed.success) {
    return {
      fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<
        string,
        string[] | undefined
      >,
      values,
    };
  }
  const idRaw = str(formData, "announcementId");
  const id = idRaw ? idSchema.safeParse(idRaw) : null;
  if (id && !id.success) return { error: "Invalid announcement.", values };

  const row = {
    course_id: parsed.data.audience === "all" ? null : parsed.data.audience,
    title: parsed.data.title,
    message: parsed.data.message,
  };
  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("announcements").update(row).eq("id", id.data)
    : await supabase.from("announcements").insert(row);
  if (error) {
    if (error.code === "23503") {
      return {
        fieldErrors: { audience: ["That course no longer exists."] },
        values,
      };
    }
    console.error("[announcements] save:", error);
    return { error: "Could not save. Please try again.", values };
  }
  redirect(`/admin/announcements?saved=${id ? "updated" : "posted"}`);
}

export async function deleteAnnouncement(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const id = idSchema.safeParse(str(formData, "announcementId"));
  if (!id.success) return { error: "Invalid announcement." };
  const supabase = await createClient();
  const { error } = await supabase
    .from("announcements")
    .delete()
    .eq("id", id.data);
  if (error) {
    console.error("[announcements] delete:", error);
    return { error: "Could not delete. Please try again." };
  }
  redirect("/admin/announcements?saved=deleted");
}
