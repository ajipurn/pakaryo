"use client";

import { useState } from "react";
import type { Provider } from "@/lib/llm";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const PROVIDER_OPTS: { value: Provider; label: string; hint: string }[] = [
  { value: "google", label: "Google Gemini", hint: "key diawali AIza…" },
  { value: "anthropic", label: "Anthropic Claude", hint: "key diawali sk-ant-…" },
  { value: "openai", label: "OpenAI GPT", hint: "key diawali sk-…" },
];

const REASON_TEXT: Record<string, string> = {
  quota: "Kuota demo gratis sudah habis untuk saat ini.",
  ip: "Kamu sudah mencapai batas analisis harian untuk demo gratis.",
  global: "Kuota harian demo gratis sudah habis.",
  nohostkey: "Demo ini belum dikonfigurasi dengan API key.",
  manual: "Gunakan API key milikmu sendiri.",
};

export function ByokDialog({
  open,
  onOpenChange,
  reason,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  reason: string;
  onSubmit: (provider: Provider, apiKey: string, remember: boolean) => void;
}) {
  const [provider, setProvider] = useState<Provider>("google");
  const [apiKey, setApiKey] = useState("");
  const [remember, setRemember] = useState(false);

  const hint = PROVIDER_OPTS.find((p) => p.value === provider)?.hint;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Pakai API key sendiri</DialogTitle>
          <DialogDescription>
            {REASON_TEXT[reason] ?? REASON_TEXT.manual} Key kamu hanya dipakai untuk permintaan ini,
            tidak pernah disimpan di server.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Provider</Label>
            <Select value={provider} onValueChange={(v) => setProvider(v as Provider)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PROVIDER_OPTS.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="apikey">API key</Label>
            <Input
              id="apikey"
              type="password"
              autoComplete="off"
              placeholder={hint}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">{hint}</p>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            Ingat key di browser ini (localStorage — jangan dipakai di komputer bersama)
          </label>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button disabled={!apiKey.trim()} onClick={() => onSubmit(provider, apiKey.trim(), remember)}>
            Analisis dengan key ini
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
