"use client";

import { useRef, useState } from "react";
import { extractPdfText } from "@/lib/pdf";
import { MAX_CHARS } from "@/lib/validate";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type PdfStatus = "idle" | "extracting" | "done" | "empty" | "error";

export function CvForm({
  cvText,
  setCvText,
  jobText,
  setJobText,
  onAnalyze,
  loading,
  byokActive,
  byokLabel,
  onUseOwnKey,
  onClearKey,
}: {
  cvText: string;
  setCvText: (v: string) => void;
  jobText: string;
  setJobText: (v: string) => void;
  onAnalyze: () => void;
  loading: boolean;
  byokActive: boolean;
  byokLabel?: string;
  onUseOwnKey: () => void;
  onClearKey: () => void;
}) {
  const [pdf, setPdf] = useState<PdfStatus>("idle");
  const [tab, setTab] = useState("paste");
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPdf("extracting");
    try {
      const text = await extractPdfText(file);
      if (!text) {
        setPdf("empty");
        return;
      }
      setCvText(text.slice(0, MAX_CHARS));
      setPdf("done");
      setTab("paste");
    } catch {
      setPdf("error");
    }
  }

  const canSubmit = cvText.trim() && jobText.trim() && !loading;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>CV kamu</Label>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="paste">Tempel teks</TabsTrigger>
            <TabsTrigger value="upload">Unggah PDF</TabsTrigger>
          </TabsList>
          <TabsContent value="paste">
            <Textarea
              placeholder="Tempel isi CV kamu di sini…"
              className="min-h-48"
              maxLength={MAX_CHARS}
              value={cvText}
              onChange={(e) => setCvText(e.target.value)}
            />
          </TabsContent>
          <TabsContent value="upload">
            <div className="flex flex-col items-start gap-2 rounded-lg border border-dashed p-6">
              <input
                ref={fileRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={onFile}
              />
              <Button variant="outline" onClick={() => fileRef.current?.click()}>
                Pilih file PDF
              </Button>
              {pdf === "extracting" && <p className="text-sm text-muted-foreground">Membaca PDF…</p>}
              {pdf === "done" && (
                <p className="text-sm text-emerald-600">
                  Teks terbaca ({cvText.length} karakter). Cek di tab “Tempel teks”.
                </p>
              )}
              {pdf === "empty" && (
                <p className="text-sm text-amber-600">
                  Tidak ada teks terbaca (PDF hasil scan/gambar). Tempel teks CV secara manual.
                </p>
              )}
              {pdf === "error" && (
                <p className="text-sm text-rose-600">Gagal membaca PDF. Coba tempel teks manual.</p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <div className="space-y-2">
        <Label htmlFor="job">Deskripsi lowongan</Label>
        <Textarea
          id="job"
          placeholder="Tempel deskripsi lowongan / job posting…"
          className="min-h-40"
          maxLength={MAX_CHARS}
          value={jobText}
          onChange={(e) => setJobText(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button size="lg" disabled={!canSubmit} onClick={onAnalyze}>
          {loading ? "Menganalisis…" : "Analisis kecocokan"}
        </Button>
        {byokActive ? (
          <span className="text-sm text-muted-foreground">
            Pakai key sendiri ({byokLabel}) ·{" "}
            <button className="underline" onClick={onClearKey}>
              hapus
            </button>
          </span>
        ) : (
          <button className="text-sm text-muted-foreground underline" onClick={onUseOwnKey}>
            Pakai API key sendiri
          </button>
        )}
      </div>
    </div>
  );
}
