# Pakaryo

**Analisis kecocokan CV dengan posisi incaran, ditenagai AI.** Unggah CV (PDF/DOCX) + posisi
target → skor kecocokan beserta penjelasan kesenjangannya. Indonesian-first, open source.

- 🔒 **CV kamu tidak pernah disimpan.** Stateless — tanpa akun, tanpa database.
- 🧮 **Skor yang bisa dijelaskan.** Rubrik tetap (Keahlian 40 / Pengalaman 35 / Pendidikan 10 / ATS 15), `temperature=0`, bobot dihitung sistem.
- 🔑 **BYOK.** Kuota demo gratis habis? Pakai API key sendiri (Gemini / Claude / OpenAI). Key hanya dipakai untuk satu permintaan, tidak pernah disimpan/di-log di server.

## Jalankan lokal

```bash
bun install
cp .env.example .env.local   # isi GEMINI_API_KEY
bun dev                      # http://localhost:3000
```

`GEMINI_API_KEY` dari [Google AI Studio](https://aistudio.google.com/apikey) (ada free tier).
Tanpa Upstash env, rate limit dimatikan (cocok untuk lokal/self-host).

## Konfigurasi (env)

| Variabel | Guna |
|----------|------|
| `GEMINI_API_KEY` | Key host default (provider Gemini). |
| `LLM_PROVIDER` / `LLM_MODEL` | Ganti provider/model host default (`google`\|`anthropic`\|`openai`). |
| `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` | Key host bila pakai provider tsb. |
| `UPSTASH_REDIS_REST_URL` / `_TOKEN` | Aktifkan abuse guard (per-IP + cap harian global). |
| `RATE_LIMIT_PER_IP` / `RATE_LIMIT_GLOBAL_DAILY` | Batas (default 5 / 500). |

## Cara kerja

```
Unggah CV (PDF/DOCX) + posisi target (wajib) + deskripsi (opsional)
  → saat submit: teks CV diekstrak di browser (unpdf / mammoth)
  → cek ukuran + rate limit (IP + cap global)
  → AI SDK generateObject(rubrik, temperature 0)   [host key → kuota habis: prompt BYOK]
  → skor keseluruhan + 4 dimensi + kesenjangan + ringkasan
  → salin / cetak.  tidak ada yang disimpan.
```

CV diekstrak di browser (PDF `unpdf`, DOCX `mammoth`) sehingga file mentah tidak pernah ke
server. PDF hasil scan (tanpa lapisan teks) → coba file lain. Tanpa deskripsi lowongan, AI
memakai ekspektasi umum untuk posisi yang dituju.

## Deploy

Vercel (rekomendasi): import repo, set env di atas. Provider-agnostic via
[Vercel AI SDK](https://sdk.vercel.ai/).

## Stack

Next.js · TypeScript · Plus Jakarta Sans · Tailwind + shadcn/ui · Vercel AI SDK
(`generateObject` + Zod) · Upstash (rate limit) · unpdf (PDF) · mammoth (DOCX).

## Belum dibuat (v2)

Streaming hasil · akun & riwayat · link berbagi · PDF via vision model · rewrite bullet CV.

## Lisensi

[AGPL-3.0](LICENSE). Meng-host versi modifikasi → wajib membuka perubahanmu.
