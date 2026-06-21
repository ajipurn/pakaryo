# Pakaryo — Spec

**AI-powered CV analysis tool.** Candidate pastes/uploads their CV + a job ad, gets a
trustworthy, explained job-match score. Indonesian-first. Open source (AGPL-3.0), with a
free hosted demo.

---

## Product

- **User:** the job candidate (not recruiters).
- **Core output:** a job-match score with an explanation of the gaps — *why* the number is
  what it is, and what to fix.
- **Inputs:** the candidate's CV + a target job posting.
- **Promise:** trustworthy, explainable score. We never store your CV.

## Scoring

- **Engine:** LLM judgment against a **fixed rubric**, `temperature=0`, structured JSON
  output. No embeddings / no legacy-ATS keyword pipeline.
- **Rubric dimensions (fixed weights):**
  | Dimension | Weight |
  |-----------|--------|
  | Skills | 40 |
  | Experience | 35 |
  | Education | 10 |
  | ATS / Keywords | 15 |
- **Output schema (Zod, provider-agnostic):**
  ```ts
  {
    overallScore: number,            // 0-100
    dimensions: [
      { name, score, weight, matched: string[], missing: string[], note: string }
    ],
    topGaps: [ { gap, whyItMatters, howToFix } ],   // 3-5 actionable items
    summary: string                                 // 1-2 sentence verdict
  }
  ```
- **Weights are constants** (self-hosters can edit). No LLM-chosen weights — keeps scores
  reproducible and comparable.

## Inputs / parsing

- **CV:** PDF upload, text-layer extraction (`pdf-parse`). If extraction is empty/garbage →
  fall back to "paste text instead". No OCR, no vision model in v1.
- **Job ad:** paste text.
- **Size guard:** reject oversized CV / job-ad payloads to cap token spend.

## Stack

- **Next.js + TypeScript**, deployed on **Vercel**. UI + API routes in one app.
- **UI:** Tailwind + shadcn/ui (components owned in-repo).
- **LLM:** provider-agnostic via **Vercel AI SDK** (`generateObject` + Zod schema).
  - Default demo model: `gemini-2.5-flash` (free tier, strong Bahasa Indonesia).
  - Any contributor / self-hoster sets their own provider via env (`LLM_MODEL` + key).

## Persistence

- **Fully stateless.** No database, no accounts, no CV storage. Result lives in the browser
  session only. Privacy is a feature.
- Only state anywhere = rate-limit counters (Upstash), which hold counters, not PII.

## BYOK (bring your own key)

- **Storage:** browser-only, per-request. Key sent in the request body over HTTPS, used
  server-side for that one call, **never persisted or logged server-side**. Optional
  "remember key" = `localStorage` in the user's own browser, with a clear warning.
- **Failover:** host Gemini key is the default. On quota/rate-limit (`429` /
  `RESOURCE_EXHAUSTED`) → UI prompts for the user's key, then retries.
- **Manual toggle:** power users / self-hosters can paste a key upfront.
- **Provider choice:** BYOK lets the user pick Gemini / Claude / GPT (key + provider
  selector). Validate key format per provider before the call.

### Security non-negotiables
- User key travels only in the request body, over HTTPS — never in a URL/query string.
- Never log the key (scrub from request logging + error reports).
- Never echo the key back in any response.
- Never store the key server-side.

## Abuse protection (free demo / host key)

- **Per-IP rate limit** (e.g. 3-5 scores/IP/day) via Upstash Redis rate-limiter.
- **Global daily cap** as a hard backstop on the host bill.
- Both limits route to the **same BYOK prompt** — hit limit → "add your key".
- Input size cap (above) also guards token drain.

## Localization

- **Indonesian-first.** UI copy in Bahasa Indonesia.
- Prompts handle mixed Bahasa + English CVs natively (no translation step).
- **Output language follows the job-ad language**, defaulting to Bahasa.

## UX

- **Scoring call:** `generateObject`, await full result, show animated skeleton + staged
  copy ("Membaca CV… mencocokkan skill… menilai…"). No streaming in v1.
- **Result UI:** overall score ring + 4 dimension bars + gap cards + summary.
- **Export:** copy-to-clipboard + download report via native `window.print()` + print CSS.
  No PDF lib. No share-links (would reintroduce storage/PII).

## Data flow

```
CV (PDF→text | paste) + job ad
  → size guard + IP/global rate check
  → AI SDK generateObject(rubric schema, temp=0)
     [host Gemini key → on quota: BYOK prompt → retry with user key]
  → render: overall ring + 4 dim bars + gap cards + summary
  → copy / print.  nothing persisted.
```

## License

- **AGPL-3.0.** Network copyleft — anyone hosting a modified version must open their
  changes. Self-hosting and contribution stay open.

## Deferred (v2+)

- Streaming results (`streamObject`)
- Accounts + scoring history
- Shareable result links (needs storage + explicit consent)
- Vision-model PDF parsing (two-column / scanned CVs)
- AI-rewritten CV bullets (hallucination / lying-on-CV risk — held back deliberately)
