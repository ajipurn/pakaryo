"use client";

import { useState } from "react";
import type { AnalysisResult } from "@/lib/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScoreRing, scoreColor } from "@/components/score-ring";

function DimensionBar({ label, weight, score }: { label: string; weight: number; score: number }) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-sm">
        <span className="font-medium">
          {label} <span className="text-muted-foreground">· bobot {weight}%</span>
        </span>
        <span className={`font-semibold ${scoreColor(score)}`}>{score}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full ${scoreColor(score)} bg-current transition-[width] duration-700`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

export function ResultView({ result, onReset }: { result: AnalysisResult; onReset: () => void }) {
  const [copied, setCopied] = useState(false);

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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <h2 className="text-xl font-semibold">Hasil Analisis</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={copyReport}>
            {copied ? "Tersalin!" : "Salin"}
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            Unduh / Cetak
          </Button>
          <Button variant="ghost" size="sm" onClick={onReset}>
            Analisis lagi
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="flex flex-col items-center gap-6 pt-6 sm:flex-row sm:items-center">
          <ScoreRing value={result.overallScore} />
          <div className="flex-1">
            <p className="text-sm leading-relaxed text-muted-foreground">{result.summary}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Rincian Dimensi</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {result.dimensions.map((d) => (
            <div key={d.key} className="space-y-2">
              <DimensionBar label={d.label} weight={d.weight} score={d.score} />
              {d.note && <p className="text-xs text-muted-foreground">{d.note}</p>}
              <div className="flex flex-wrap gap-1.5">
                {d.matched.map((m, i) => (
                  <Badge key={`m${i}`} variant="secondary" className="font-normal">
                    ✓ {m}
                  </Badge>
                ))}
                {d.missing.map((m, i) => (
                  <Badge key={`x${i}`} variant="outline" className="font-normal text-rose-600">
                    ✗ {m}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Kesenjangan Utama</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {result.topGaps.map((g, i) => (
            <div key={i} className="rounded-lg border p-3">
              <p className="font-medium">{g.gap}</p>
              <p className="mt-1 text-sm text-muted-foreground">{g.whyItMatters}</p>
              <p className="mt-1 text-sm">
                <span className="font-medium">Perbaikan: </span>
                {g.howToFix}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
