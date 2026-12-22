"use client";

import { track } from "@vercel/analytics";
import { useEffect } from "react";

import type {
  AnalyticsEventName,
  AnalyticsEvents,
} from "@/lib/monitoring/events";

/** Sends one analytics event when it mounts (e.g. a page was viewed). Renders nothing. */
export function TrackEvent<E extends AnalyticsEventName>({
  name,
  props,
}: {
  name: E;
  props: AnalyticsEvents[E];
}) {
  const key = JSON.stringify(props);
  useEffect(() => {
    track(name, JSON.parse(key) as AnalyticsEvents[E]);
  }, [name, key]);
  return null;
}
