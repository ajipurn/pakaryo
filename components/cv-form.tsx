"use client";

import { useRef, useState } from "react";
import { FileText, Briefcase, Upload, Sparkles, Loader2 } from "lucide-react";
import { extractPdfText } from "@/lib/pdf";
import { MAX_CHARS } from "@/lib/validate";
import { Card, CardContent } from "@/components/ui/card";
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
    <Card className="shadow-sm">
      <CardContent className="space-y-7 p-6 sm:p-8">
        <div className="space-y-2.5">
          <Label className="flex items-center gap-2 text-sm font-semibold">
            <FileText className="size-4 text-primary" /> CV kamu
          </Label>
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList>
              <TabsTrigger value="paste">Tempel teks</TabsTrigger>
              <TabsTrigger value="upload">Unggah PDF</TabsTrigger>
            </TabsList>
            <TabsContent value="paste">
              <Textarea
                placeholder="Tempel isi CV kamu di sini…"
                className="min-h-48 resize-y"
                maxLength={MAX_CHARS}
                value={cvText}
                onChange={(e) => setCvText(e.target.value)}
              />
              <p className="mt-1 text-right text-xs text-muted-foreground">
                {cvText.length.toLocaleString("id")}/{MAX_CHARS.toLocaleString("id")}
              </p>
            </TabsContent>
            <TabsContent value="upload">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex w-full flex-col items-center gap-2 rounded-xl border border-dashed bg-muted/30 px-6 py-10 text-center transition-colors hover:border-primary/50 hover:bg-muted/60"
              >
                <Upload className="size-6 text-primary" />
                <span className="text-sm font-medium">Klik untuk pilih file PDF</span>
                <span className="text-xs text-muted-foreground">
                  Teks diekstrak di browser — file tidak diunggah ke server.
                </span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={onFile}
              />
              {pdf === "extracting" && (
                <p className="mt-2 text-sm text-muted-foreground">Membaca PDF…</p>
              )}
              {pdf === "done" && (
                <p className="mt-2 text-sm text-emerald-600">
                  Teks terbaca ({cvText.length.toLocaleString("id")} karakter). Cek di tab “Tempel teks”.
                </p>
              )}
              {pdf === "empty" && (
                <p className="mt-2 text-sm text-amber-600">
                  Tidak ada teks terbaca (PDF hasil scan/gambar). Tempel teks CV secara manual.
                </p>
              )}
              {pdf === "error" && (
                <p className="mt-2 text-sm text-rose-600">
                  Gagal membaca PDF. Coba tempel teks manual.
                </p>
              )}
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-2.5">
          <Label htmlFor="job" className="flex items-center gap-2 text-sm font-semibold">
            <Briefcase className="size-4 text-primary" /> Deskripsi lowongan
          </Label>
          <Textarea
            id="job"
            placeholder="Tempel deskripsi lowongan / job posting…"
            className="min-h-40 resize-y"
            maxLength={MAX_CHARS}
            value={jobText}
            onChange={(e) => setJobText(e.target.value)}
          />
        </div>

        <div className="space-y-3">
          <Button size="lg" className="w-full" disabled={!canSubmit} onClick={onAnalyze}>
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Menganalisis…
              </>
            ) : (
              <>
                <Sparkles className="size-4" /> Analisis kecocokan
              </>
            )}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            {byokActive ? (
              <>
                Pakai key sendiri ({byokLabel}) ·{" "}
                <button className="underline underline-offset-2" onClick={onClearKey}>
                  hapus
                </button>
              </>
            ) : (
              <button className="underline underline-offset-2" onClick={onUseOwnKey}>
                Pakai API key sendiri
              </button>
            )}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
