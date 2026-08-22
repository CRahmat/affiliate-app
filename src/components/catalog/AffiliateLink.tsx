"use client";

import type { CSSProperties, ReactNode } from "react";
import { sendTrackEvent } from "@/components/analytics/PageViewTracker";

export function AffiliateLink({
  href,
  productId,
  platformId,
  className,
  style,
  ariaLabel,
  children,
}: {
  href: string;
  productId: string;
  platformId: string;
  className?: string;
  style?: CSSProperties;
  ariaLabel?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer sponsored"
      aria-label={ariaLabel}
      className={className}
      style={style}
      onClick={() => sendTrackEvent({ type: "click", productId, platformId })}
    >
      {children}
    </a>
  );
}
