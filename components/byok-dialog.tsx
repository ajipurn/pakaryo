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
  { value: "google", label: "Google Gemini", hint: "kunci diawali AIza…" },
  { value: "anthropic", label: "Anthropic Claude", hint: "kunci diawali sk-ant-…" },
  { value: "openai", label: "OpenAI GPT", hint: "kunci diawali sk-…" },
];

const REASON_TEXT: Record<string, string> = {
  quota: "Kuota demo gratis telah habis untuk saat ini.",
  ip: "Anda telah mencapai batas analisis harian untuk demo gratis.",
  global: "Kuota harian demo gratis telah habis.",
  nohostkey: "Demo ini belum dikonfigurasi dengan kunci API.",
  manual: "Gunakan kunci API milik Anda sendiri.",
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
          <DialogTitle>Gunakan Kunci API Sendiri</DialogTitle>
          <DialogDescription>
            {REASON_TEXT[reason] ?? REASON_TEXT.manual} Kunci API Anda hanya digunakan untuk
            permintaan ini dan tidak pernah disimpan di server.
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
            <Label htmlFor="apikey">Kunci API</Label>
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
            Ingat kunci di peramban ini (localStorage — jangan gunakan di komputer bersama)
          </label>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button disabled={!apiKey.trim()} onClick={() => onSubmit(provider, apiKey.trim(), remember)}>
            Analisis dengan kunci ini
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
