import type { Metadata } from "next";

import { LegalPage } from "@/components/legal/legal-page";
import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: "Refund policy",
  description: `When ${brand.name} course fees can be refunded.`,
  alternates: { canonical: "/refund-policy" },
};

// TODO: draft text. Decide your refund rules and replace it before launch.
export default function RefundPolicyPage() {
  return (
    <LegalPage title="Refund policy" updated="December 2026">
      <p>
        Watch the free preview lessons before you pay, so you know the course is
        right for you.
      </p>
      <h2>Payments we cannot match</h2>
      <p>
        If we cannot find your deposit, we will reject the slip and tell you
        why. You can upload a new slip, or contact us on WhatsApp.
      </p>
      <h2>Refund requests</h2>
      <p>
        Message us on WhatsApp with your reference code (for example DSA-10023).
        We review each request and reply within a few days.
      </p>
    </LegalPage>
  );
}
