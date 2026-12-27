"use client";

import { useEffect } from "react";
import { toast } from "sonner";

/** Shows a success toast once when rendered (e.g. after a redirect with ?submitted=1). */
export function ToastOnMount({ message, id }: { message: string; id: string }) {
  useEffect(() => {
    // The id stops a second toast in React's dev double-effect.
    toast.success(message, { id });
  }, [message, id]);
  return null;
}
