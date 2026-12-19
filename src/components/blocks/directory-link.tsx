"use client";

import Link, { useLinkStatus } from "next/link";
import { useRouter } from "next/navigation";
import { type ComponentProps, useEffect, useRef, useState } from "react";

// One high-traffic continuation can be below the fold in a long directory.
export function WarmRoute({ href }: { href: string }) {
  const router = useRouter();
  useEffect(() => {
    router.prefetch(href);
  }, [href, router]);
  return null;
}

function PendingLink() {
  const { pending } = useLinkStatus();
  return pending ? <span hidden data-navigating="" /> : null;
}

// Large directories can expose dozens of links at once. Start Next's normal
// prefetch only when the reader pauses over a card or focuses it by keyboard.
export default function DirectoryLink({
  onMouseEnter,
  onMouseLeave,
  onFocus,
  eager = false,
  children,
  ...props
}: Omit<ComponentProps<typeof Link>, "prefetch"> & { eager?: boolean }) {
  const [interested, setInterested] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <Link
      {...props}
      prefetch={eager || interested ? null : false}
      onMouseEnter={(event) => {
        onMouseEnter?.(event);
        if (!interested && !eager) {
          timer.current = window.setTimeout(() => setInterested(true), 120);
        }
      }}
      onMouseLeave={(event) => {
        window.clearTimeout(timer.current);
        onMouseLeave?.(event);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        if (event.currentTarget.matches(":focus-visible")) setInterested(true);
      }}
    >
      {children}
      <PendingLink />
    </Link>
  );
}
