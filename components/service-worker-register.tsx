"use client";

import { useEffect } from "react";

/**
 * Registers /sw.js so the installed app opens offline.
 * Production only: in `next dev` a service worker would serve stale bundles.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then(() => navigator.serviceWorker.ready)
      .then((reg) => {
        // Assets of this first visit loaded before the worker existed: hand them over so
        // the app also opens offline the very next time.
        const urls = performance
          .getEntriesByType("resource")
          .map((e) => e.name)
          .filter((u) => u.startsWith(`${location.origin}/_next/static/`));
        reg.active?.postMessage({ type: "CACHE_URLS", urls });
      })
      .catch(() => {});
  }, []);
  return null;
}
