import type { Metadata } from "next";

import { LegalPage } from "@/components/legal/legal-page";
import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: "Terms of use",
  description: `The terms for using ${brand.name} courses and classes.`,
  alternates: { canonical: "/terms" },
};

// TODO: draft text. Have it reviewed and replace it before launch.
export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated="December 2026">
      <p>
        These terms apply when you create an account on {brand.name} or join one
        of our courses.
      </p>
      <h2>Your account</h2>
      <ul>
        <li>Your account is for you only. Do not share your login.</li>
        <li>
          You can be signed in on up to 2 devices at a time. Signing in on a
          third device signs out the oldest one.
        </li>
        <li>Keep your name and phone number up to date.</li>
      </ul>
      <h2>Course access</h2>
      <ul>
        <li>
          After your payment is approved, you can access the course for 6
          months.
        </li>
        <li>
          Videos, notes and live class links are for your own study. Do not
          record, copy, share or resell them.
        </li>
      </ul>
      <h2>Changes</h2>
      <p>
        We may update course content and these terms. We will tell enrolled
        students about important changes.
      </p>
    </LegalPage>
  );
}
