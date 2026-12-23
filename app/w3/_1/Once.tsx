"use client";

import type { ReactNode } from "react";
import { useSeenOnce } from "../_shared/hooks";

/** Sets data-seen once the block has been on screen; the CSS does the rest. */
export function Once({ children, className, threshold = 0.45, ...rest }: { children: ReactNode; className?: string; threshold?: number } & React.HTMLAttributes<HTMLDivElement>) {
  const [ref, seen] = useSeenOnce<HTMLDivElement>(threshold);
  return (
    <div ref={ref} className={className} data-seen={seen || undefined} {...rest}>
      {children}
    </div>
  );
}
