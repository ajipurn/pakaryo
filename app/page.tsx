"use client";

import { useEffect, useState } from "react";
import type { Provider } from "@/lib/llm";
import type { AnalysisResult } from "@/lib/schema";
import { CvForm } from "@/components/cv-form";
import { ResultView } from "@/components/result-view";
import { SkeletonResult } from "@/components/skeleton-result";
import { ByokDialog } from "@/components/byok-dialog";

type Byok = { provider: Provider; apiKey: string };

const LS_KEY = "pakaryo-byok";
const PROVIDER_LABEL: Record<Provider, string> = {
  google: "Gemini",
  anthropic: "Claude",
  openai: "OpenAI",
};

export default function Home() {
  const [cvText, setCvText] = useState("");
  const [jobText, setJobText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState("");
  const [byok, setByok] = useState<Byok | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [reason, setReason] = useState("manual");

  useEffect(() => {
    try {
      const s = localStorage.getItem(LS_KEY);
      // Load persisted key after mount (not in initializer) to avoid SSR hydration mismatch.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (s) setByok(JSON.parse(s));
    } catch {
      /* ignore corrupt storage */
    }
  }, []);

  async function analyze(useKey?: Byok | null) {
    const key = useKey === undefined ? byok : useKey;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          cvText,
          jobText,
          ...(key ? { provider: key.provider, apiKey: key.apiKey } : {}),
        }),
      });
      const data = await res.json();
      if (res.ok && data.result) {
        setResult(data.result);
      } else if (data.needKey) {
        setReason(data.reason ?? "quota");
        setDialogOpen(true);
      } else {
        setError(data.error ?? "Terjadi kesalahan.");
      }
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  function submitKey(provider: Provider, apiKey: string, remember: boolean) {
    const k = { provider, apiKey };
    setByok(k);
    setDialogOpen(false);
    if (remember) {
      try {
        localStorage.setItem(LS_KEY, JSON.stringify(k));
      } catch {
        /* ignore */
      }
    }
    analyze(k);
  }

  function clearKey() {
    setByok(null);
    try {
      localStorage.removeItem(LS_KEY);
    } catch {
      /* ignore */
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <header className="mb-8 print:mb-4">
        <h1 className="text-2xl font-bold">Pakaryo</h1>
        <p className="text-muted-foreground">
          Analisis kecocokan CV dengan lowongan, ditenagai AI.
        </p>
      </header>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <SkeletonResult />
      ) : result ? (
        <ResultView result={result} onReset={() => setResult(null)} />
      ) : (
        <CvForm
          cvText={cvText}
          setCvText={setCvText}
          jobText={jobText}
          setJobText={setJobText}
          onAnalyze={() => analyze()}
          loading={loading}
          byokActive={!!byok}
          byokLabel={byok ? PROVIDER_LABEL[byok.provider] : undefined}
          onUseOwnKey={() => {
            setReason("manual");
            setDialogOpen(true);
          }}
          onClearKey={clearKey}
        />
      )}

      <footer className="mt-12 text-center text-xs text-muted-foreground print:hidden">
        CV kamu tidak pernah disimpan di server. Open source (AGPL-3.0).
      </footer>

      <ByokDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        reason={reason}
        onSubmit={submitKey}
      />
    </main>
  );
}
