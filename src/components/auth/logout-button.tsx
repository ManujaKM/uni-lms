"use client";

import { Loader2Icon } from "lucide-react";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth/actions";

/**
 * Signs out, then does a full page load to "/" so nothing cached while signed
 * in (dashboard pages, header) can be shown again, e.g. via the Back button.
 */
export function LogoutButton({ className }: { className?: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      variant="outline"
      className={className}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await signOut();
          window.location.replace("/");
        })
      }
    >
      {pending && <Loader2Icon className="animate-spin" />}
      Log out
    </Button>
  );
}
