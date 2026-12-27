"use server";

import { z } from "zod";

import { whatsappLink } from "@/config/brand";
import { reportError } from "@/lib/monitoring/server";
import {
  clientIp,
  hashKey,
  isRateLimited,
  RATE_LIMITS,
  TOO_MANY_ATTEMPTS,
} from "@/lib/rate-limit";
import { getSiteSettings } from "@/lib/settings/queries";
import { createAdminClient } from "@/lib/supabase/admin";

import { leadSchema, type LeadFormState } from "./validation";

function str(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
}

/**
 * Saves a lead for the free resource, then returns its download link. Public:
 * validated with zod and rate limited per IP and per phone number. The leads
 * table has no insert policy, so this server action (service role) is the only
 * way in.
 */
export async function submitLead(
  _prev: LeadFormState,
  formData: FormData,
): Promise<LeadFormState> {
  const values = {
    name: str(formData, "name"),
    phone: str(formData, "phone"),
    university: str(formData, "university"),
    email: str(formData, "email"),
    consent: str(formData, "consent"),
  };
  // Honeypot: real people never fill this hidden field.
  if (str(formData, "website"))
    return { error: "Something went wrong.", values };

  const { leadMagnet } = await getSiteSettings();
  if (!leadMagnet.pdf_path) {
    return { error: "This resource isn't available right now.", values };
  }

  const parsed = leadSchema.safeParse(values);
  if (!parsed.success) {
    return {
      fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<
        string,
        string[] | undefined
      >,
      values,
    };
  }

  const ip = await clientIp();
  if (
    await isRateLimited([
      ip && { key: `lead:ip:${hashKey(ip)}`, ...RATE_LIMITS.leadPerIp },
      {
        key: `lead:phone:${hashKey(parsed.data.phone)}`,
        ...RATE_LIMITS.leadPerPhone,
      },
    ])
  ) {
    return { error: TOO_MANY_ATTEMPTS, values };
  }

  const { error } = await createAdminClient()
    .from("leads")
    .insert({
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email,
      university: parsed.data.university,
      resource: leadMagnet.title.slice(0, 200) || "Free resource",
      consent: true,
    });
  if (error) {
    reportError("leads", "insert", error);
    return { error: "Couldn't send that. Please try again.", values };
  }

  return {
    done: {
      pdfUrl: leadMagnet.pdf_path,
      channelUrl:
        leadMagnet.whatsapp_channel_url ||
        whatsappLink("Hi! I downloaded the free practice set."),
    },
  };
}
