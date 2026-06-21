"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGsap } from "@/lib/use-gsap";

const STAGES = [
  "Membaca CV Anda…",
  "Mencocokkan keahlian…",
  "Menilai pengalaman…",
  "Menyusun hasil…",
];

// CV body lines: [y, width]
const LINES: [number, number][] = [
  [112, 150],
  [130, 120],
  [148, 140],
  [166, 95],
  [192, 150],
  [210, 130],
  [228, 145],
  [246, 100],
];

export function ScanLoader() {
  const [stage, setStage] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const t = setInterval(() => setStage((s) => (s + 1) % STAGES.length), 2200);
    return () => clearInterval(t);
  }, []);

  useGsap(() => {
    gsap.fromTo(
      beamRef.current,
      { y: 0 },
      { y: 214, duration: 1.6, repeat: -1, yoyo: true, ease: "sine.inOut" },
    );
  }, rootRef);

  return (
    <div ref={rootRef} className="flex flex-col items-center gap-6 py-10">
      <svg
        viewBox="0 0 360 320"
        className="w-56 max-w-full text-primary"
        role="img"
        aria-label="Menganalisis CV"
      >
        <defs>
          <linearGradient id="beamBand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
            <stop offset="50%" stopColor="currentColor" stopOpacity="0.22" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          <filter id="beamBlur" x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation="2" />
          </filter>
          <clipPath id="paperClip">
            <rect x="80" y="30" width="200" height="250" rx="14" />
          </clipPath>
        </defs>

        {/* paper */}
        <rect
          x="80"
          y="30"
          width="200"
          height="250"
          rx="14"
          fill="var(--card)"
          stroke="var(--border)"
          strokeWidth="2"
        />

        {/* header: avatar + two lines */}
        <circle cx="112" cy="72" r="16" fill="var(--muted)" />
        <rect x="138" y="62" width="86" height="8" rx="4" fill="var(--muted)" />
        <rect x="138" y="80" width="58" height="8" rx="4" fill="var(--muted)" />

        {/* body lines */}
        {LINES.map(([y, w], i) => (
          <rect key={i} x="100" y={y} width={w} height="7" rx="3.5" fill="var(--muted)" />
        ))}

        {/* scan beam (clipped to paper) */}
        <g clipPath="url(#paperClip)">
          <g ref={beamRef}>
            <rect
              x="80"
              y="24"
              width="200"
              height="44"
              fill="url(#beamBand)"
              filter="url(#beamBlur)"
            />
            <rect x="84" y="45" width="192" height="2.5" rx="1.25" fill="currentColor" />
          </g>
        </g>
      </svg>

      <p className="text-sm font-medium text-muted-foreground" aria-live="polite">
        {STAGES[stage]}
      </p>
    </div>
  );
}
