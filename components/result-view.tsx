"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { Copy, Check, Printer, RotateCcw, ListChecks, Lightbulb } from "lucide-react";
import { useGsap } from "@/lib/use-gsap";
import type { AnalysisResult } from "@/lib/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScoreRing, scoreColor } from "@/components/score-ring";

function DimensionBar({ label, weight, score }: { label: string; weight: number; score: number }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between text-sm">
        <span className="font-medium">
          {label} <span className="text-muted-foreground">· bobot {weight}%</span>
        </span>
        <span className={`font-semibold ${scoreColor(score)}`}>{score}</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          data-bar
          className={`h-full rounded-full ${scoreColor(score)} bg-current`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

export function ResultView({ result, onReset }: { result: AnalysisResult; onReset: () => void }) {
  const [copied, setCopied] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useGsap(() => {
    gsap.from("[data-card]", { y: 18, opacity: 0, duration: 0.5, stagger: 0.1, ease: "power2.out" });
    gsap.from("[data-bar]", { width: 0, duration: 0.9, stagger: 0.08, ease: "power2.out", delay: 0.25 });
  }, rootRef);

  async function copyReport() {
    const lines = [
      `Skor kecocokan: ${result.overallScore}/100`,
      "",
      ...result.dimensions.map((d) => `${d.label} (bobot ${d.weight}%): ${d.score}/100 — ${d.note}`),
      "",
      "Kesenjangan utama:",
      ...result.topGaps.map((g, i) => `${i + 1}. ${g.gap} — ${g.howToFix}`),
      "",
      result.summary,
    ];
    await navigator.clipboard.writeText(lines.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div ref={rootRef} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <h2 className="text-xl font-semibold">Hasil Analisis</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={copyReport}>
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? "Tersalin" : "Salin"}
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="size-4" /> Cetak
          </Button>
          <Button variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw className="size-4" /> Ulangi
          </Button>
        </div>
      </div>

      <Card data-card className="overflow-hidden shadow-sm">
        <CardContent className="flex flex-col items-center gap-6 p-6 sm:flex-row sm:p-8">
          <ScoreRing value={result.overallScore} />
          <div className="flex-1 text-center sm:text-left">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Skor kecocokan
            </p>
            <p className="mt-1.5 text-sm leading-relaxed">{result.summary}</p>
          </div>
        </CardContent>
      </Card>

      <Card data-card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ListChecks className="size-4 text-primary" /> Rincian Dimensi
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {result.dimensions.map((d) => (
            <div key={d.key} className="space-y-2">
              <DimensionBar label={d.label} weight={d.weight} score={d.score} />
              {d.note && <p className="text-xs text-muted-foreground">{d.note}</p>}
              {(d.matched.length > 0 || d.missing.length > 0) && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {d.matched.map((m, i) => (
                    <Badge
                      key={`m${i}`}
                      variant="secondary"
                      className="border-emerald-200 bg-emerald-50 font-normal text-emerald-700"
                    >
                      ✓ {m}
                    </Badge>
                  ))}
                  {d.missing.map((m, i) => (
                    <Badge
                      key={`x${i}`}
                      variant="outline"
                      className="border-rose-200 font-normal text-rose-600"
                    >
                      ✗ {m}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card data-card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Lightbulb className="size-4 text-primary" /> Kesenjangan Utama
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {result.topGaps.map((g, i) => (
            <div key={i} className="flex gap-3 rounded-lg border p-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {i + 1}
              </span>
              <div className="space-y-1">
                <p className="font-medium">{g.gap}</p>
                <p className="text-sm text-muted-foreground">{g.whyItMatters}</p>
                <p className="text-sm">
                  <span className="font-medium text-primary">Perbaikan: </span>
                  {g.howToFix}
                </p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
