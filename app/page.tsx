"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ShieldCheck, Sparkles, KeyRound, type LucideIcon } from "lucide-react";
import { useGsap } from "@/lib/use-gsap";
import type { Provider } from "@/lib/llm";
import type { AnalysisResult } from "@/lib/schema";
import { extractText, UnsupportedFileError } from "@/lib/extract";
import { MAX_CHARS } from "@/lib/validate";
import { CvForm } from "@/components/cv-form";
import { ResultView } from "@/components/result-view";
import { ScanLoader } from "@/components/scan-loader";
import { ByokDialog } from "@/components/byok-dialog";

function Chip({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
      <Icon className="size-3.5 text-primary" />
      {children}
    </span>
  );
}

type Byok = { provider: Provider; apiKey: string };

const LS_KEY = "pakaryo-byok";
const PROVIDER_LABEL: Record<Provider, string> = {
  google: "Gemini",
  anthropic: "Claude",
  openai: "OpenAI",
};

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [jobRole, setJobRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState("");
  const [byok, setByok] = useState<Byok | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [reason, setReason] = useState("manual");
  const heroRef = useRef<HTMLElement>(null);

  useGsap(() => {
    gsap.from("[data-hero]", {
      y: 16,
      opacity: 0,
      duration: 0.6,
      stagger: 0.1,
      ease: "power2.out",
    });
  }, heroRef);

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
    if (!file || !jobRole.trim()) return;
    const key = useKey === undefined ? byok : useKey;
    setLoading(true);
    setError("");
    setResult(null);

    // Extract CV text from the file at submit time (in the browser).
    let cvText: string;
    try {
      cvText = await extractText(file);
    } catch (e) {
      setLoading(false);
      setError(
        e instanceof UnsupportedFileError
          ? "Format berkas harus PDF atau DOCX."
          : "Gagal membaca berkas. Silakan coba berkas lain.",
      );
      return;
    }
    if (!cvText) {
      setLoading(false);
      setError("Berkas tidak memuat teks (kemungkinan hasil pindai). Silakan coba berkas lain.");
      return;
    }

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          cvText: cvText.slice(0, MAX_CHARS),
          jobRole,
          jobDescription: jobDescription.trim() || undefined,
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
    <div className="relative min-h-full">
      <div className="pakaryo-hero pointer-events-none absolute inset-x-0 top-0 h-80 print:hidden" />

      <main className="relative mx-auto w-full max-w-2xl px-4 py-12 sm:py-16">
        <header ref={heroRef} className="mb-10 flex flex-col items-center text-center print:mb-6">
          <Image
            data-hero
            src="/pakaryo.png"
            alt="Pakaryo"
            width={76}
            height={76}
            priority
            className="mb-4 drop-shadow-sm"
          />
          <h1 data-hero className="text-3xl font-bold tracking-tight sm:text-4xl">
            Pakaryo
          </h1>
          <p data-hero className="mt-2 max-w-md text-balance text-muted-foreground">
            Unggah CV Anda dan sebutkan posisi yang dituju untuk memperoleh skor kecocokan yang
            transparan dengan dukungan AI.
          </p>
          <div data-hero className="mt-5 flex flex-wrap justify-center gap-2 print:hidden">
            <Chip icon={ShieldCheck}>CV tidak disimpan</Chip>
            <Chip icon={Sparkles}>Skor dapat dijelaskan</Chip>
            <Chip icon={KeyRound}>Kunci API sendiri</Chip>
          </div>
        </header>

        {error && (
          <div className="mb-4 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <ScanLoader />
        ) : result ? (
          <ResultView result={result} onReset={() => setResult(null)} />
        ) : (
          <CvForm
            file={file}
            setFile={setFile}
            jobRole={jobRole}
            setJobRole={setJobRole}
            jobDescription={jobDescription}
            setJobDescription={setJobDescription}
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

        <footer className="mt-14 text-center text-xs text-muted-foreground print:hidden">
          CV Anda tidak pernah disimpan di server · Sumber terbuka (AGPL-3.0)
        </footer>
      </main>

      <ByokDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        reason={reason}
        onSubmit={submitKey}
      />
    </div>
  );
}
