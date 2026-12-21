import type { Metadata } from "next";

import { LegalPage } from "@/components/legal/legal-page";
import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: `How ${brand.name} collects and uses your information.`,
  alternates: { canonical: "/privacy" },
};

// TODO: draft text. Have it reviewed and replace it before launch.
export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="December 2026">
      <h2>What we collect</h2>
      <ul>
        <li>Your name, email, phone number and university.</li>
        <li>Payment slips you upload and the deposit details you enter.</li>
        <li>
          Which lessons you have completed, and the devices you sign in on.
        </li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To check payments, give you access and show your progress.</li>
        <li>
          Your name and phone number appear on the video player to discourage
          sharing.
        </li>
        <li>To contact you about your courses.</li>
      </ul>
      <h2>Sharing</h2>
      <p>
        We do not sell your information. It is stored with our hosting and
        database providers only to run the service.
      </p>
      <h2>Your choices</h2>
      <p>
        You can update your details on your profile page. To delete your
        account, message us on WhatsApp.
      </p>
    </LegalPage>
  );
}
