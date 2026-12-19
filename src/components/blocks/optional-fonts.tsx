"use client";

import { useEffect } from "react";

// Render with the local serif stack first. Third-party stylesheets must not
// hold up the first paint or suspend a client transition into the TCS atlas.
export function OptionalFonts({ href }: { href: string }) {
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.fetchPriority = "low";
    document.head.append(link);
    return () => link.remove();
  }, [href]);
  return null;
}
