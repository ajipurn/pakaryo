"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useIsomorphicLayoutEffect } from "@/lib/use-gsap";

export function scoreColor(value: number): string {
  if (value >= 75) return "text-emerald-500";
  if (value >= 50) return "text-amber-500";
  return "text-rose-500";
}

export function ScoreRing({ value, size = 168 }: { value: number; size?: number }) {
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, value));
  const finalOffset = c * (1 - clamped / 100);

  const wrapRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const circRef = useRef<SVGCircleElement>(null);

  useIsomorphicLayoutEffect(() => {
    const el = circRef.current;
    const num = numRef.current;
    if (el) gsap.set(el, { strokeDasharray: c });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (num) num.textContent = String(Math.round(clamped));
      if (el) gsap.set(el, { strokeDashoffset: finalOffset });
      return;
    }

    const tl = gsap.timeline();
    if (el) {
      tl.fromTo(
        el,
        { strokeDashoffset: c },
        { strokeDashoffset: finalOffset, duration: 1.1, ease: "power2.out" },
        0,
      );
    }
    const counter = { v: 0 };
    tl.to(
      counter,
      {
        v: clamped,
        duration: 1.1,
        ease: "power2.out",
        onUpdate: () => {
          if (num) num.textContent = String(Math.round(counter.v));
        },
      },
      0,
    );
    return () => {
      tl.kill();
    };
  }, [clamped, c, finalOffset]);

  return (
    <div
      ref={wrapRef}
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-muted" />
        <circle
          ref={circRef}
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className={`${scoreColor(value)} stroke-current`}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span ref={numRef} className={`text-4xl font-bold ${scoreColor(value)}`}>
          0
        </span>
        <span className="text-xs text-muted-foreground">dari 100</span>
      </div>
    </div>
  );
}
