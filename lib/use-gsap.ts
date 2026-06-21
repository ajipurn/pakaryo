"use client";

import { useEffect, useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";

/** useLayoutEffect on the client, useEffect on the server (avoids SSR warning). */
export const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Minimal stand-in for @gsap/react's useGSAP: runs the setup inside a scoped
 * gsap.context (so selector strings resolve within `scope`), reverts on cleanup,
 * and skips entirely when the user prefers reduced motion.
 */
export function useGsap(
  setup: () => void,
  scope: RefObject<HTMLElement | null>,
  deps: unknown[] = [],
) {
  useIsomorphicLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(setup, scope.current ?? undefined);
    return () => ctx.revert();
  }, deps);
}
