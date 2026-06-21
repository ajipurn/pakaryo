"use client";

import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

const STAGES = ["Membaca CV…", "Mencocokkan keahlian…", "Menilai pengalaman…", "Menyusun hasil…"];

export function SkeletonResult() {
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStage((s) => Math.min(s + 1, STAGES.length - 1)), 2500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="space-y-6">
      <p className="text-center text-sm text-muted-foreground" aria-live="polite">
        {STAGES[stage]}
      </p>
      <div className="flex flex-col items-center gap-6 rounded-xl border p-6 sm:flex-row">
        <Skeleton className="h-[168px] w-[168px] rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
      <div className="space-y-4 rounded-xl border p-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-6 w-full" />
        ))}
      </div>
    </div>
  );
}
