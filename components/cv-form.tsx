"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { UploadCloud, FileText, X, Sparkles, Loader2, Plus } from "lucide-react";
import { useGsap } from "@/lib/use-gsap";
import { ACCEPT, fileKind } from "@/lib/extract";
import { MAX_CHARS, MAX_ROLE_CHARS } from "@/lib/validate";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

function humanSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function CvForm({
  file,
  setFile,
  jobRole,
  setJobRole,
  jobDescription,
  setJobDescription,
  onAnalyze,
  loading,
  byokActive,
  byokLabel,
  onUseOwnKey,
  onClearKey,
}: {
  file: File | null;
  setFile: (f: File | null) => void;
  jobRole: string;
  setJobRole: (v: string) => void;
  jobDescription: string;
  setJobDescription: (v: string) => void;
  onAnalyze: () => void;
  loading: boolean;
  byokActive: boolean;
  byokLabel?: string;
  onUseOwnKey: () => void;
  onClearKey: () => void;
}) {
  const [dragging, setDragging] = useState(false);
  const [fileErr, setFileErr] = useState("");
  const [showDesc, setShowDesc] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useGsap(() => {
    gsap.from(cardRef.current, { y: 14, opacity: 0, duration: 0.5, ease: "power2.out" });
  }, cardRef);

  useGsap(() => {
    if (!file) return;
    gsap.from("[data-filechip]", { scale: 0.96, opacity: 0, duration: 0.35, ease: "back.out(1.6)" });
  }, cardRef, [file]);

  function pick(f: File | undefined) {
    if (!f) return;
    if (!fileKind(f)) {
      setFileErr("Format harus PDF atau DOCX.");
      return;
    }
    setFileErr("");
    setFile(f);
  }

  const canSubmit = file && jobRole.trim() && !loading;

  return (
    <div ref={cardRef}>
      <Card className="border-border/70 shadow-sm">
        <CardContent className="space-y-7 p-6 sm:p-8">
        {/* Upload */}
        <div className="space-y-2.5">
          <Label className="text-sm font-semibold">CV Anda</Label>
          {file ? (
            <div data-filechip className="flex items-center gap-3 rounded-2xl border bg-muted/40 p-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <FileText className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {fileKind(file)?.toUpperCase()} · {humanSize(file.size)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFile(null)}
                className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Hapus berkas"
              >
                <X className="size-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                pick(e.dataTransfer.files?.[0]);
              }}
              className={`flex w-full flex-col items-center gap-2.5 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
                dragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/40"
              }`}
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <UploadCloud className="size-6" />
              </span>
              <span className="text-sm font-medium">Seret dan lepas berkas, atau klik untuk memilih</span>
              <span className="text-xs text-muted-foreground">
                PDF atau DOCX · diproses di peramban, tidak diunggah ke server
              </span>
            </button>
          )}
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            className="hidden"
            onChange={(e) => pick(e.target.files?.[0])}
          />
          {fileErr && <p className="text-sm text-rose-600">{fileErr}</p>}
        </div>

        {/* Role target */}
        <div className="space-y-2.5">
          <Label htmlFor="role" className="text-sm font-semibold">
            Posisi yang dituju
          </Label>
          <Input
            id="role"
            placeholder="Contoh: Frontend Engineer, Data Analyst, Product Manager…"
            maxLength={MAX_ROLE_CHARS}
            value={jobRole}
            onChange={(e) => setJobRole(e.target.value)}
            className="h-11"
          />
        </div>

        {/* Optional description */}
        {showDesc ? (
          <div className="space-y-2.5">
            <Label htmlFor="desc" className="text-sm font-semibold">
              Deskripsi lowongan{" "}
              <span className="font-normal text-muted-foreground">(opsional)</span>
            </Label>
            <Textarea
              id="desc"
              placeholder="Tempelkan deskripsi lowongan agar hasil lebih akurat…"
              className="min-h-32 resize-y"
              maxLength={MAX_CHARS}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowDesc(true)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            <Plus className="size-4" /> Tambahkan deskripsi lowongan (opsional)
          </button>
        )}

        {/* Submit */}
        <div className="space-y-3 pt-1">
          <Button size="lg" className="h-12 w-full text-base" disabled={!canSubmit} onClick={onAnalyze}>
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
                Menggunakan kunci API sendiri ({byokLabel}) ·{" "}
                <button className="underline underline-offset-2" onClick={onClearKey}>
                  hapus
                </button>
              </>
            ) : (
              <button className="underline underline-offset-2" onClick={onUseOwnKey}>
                Gunakan kunci API sendiri
              </button>
            )}
          </p>
        </div>
      </CardContent>
      </Card>
    </div>
  );
}
