import { NextResponse } from "next/server";
import { generateObject } from "ai";
import { resolveModel, HostKeyMissingError, PROVIDERS, type Provider } from "@/lib/llm";
import { analysisSchema, buildResult } from "@/lib/schema";
import { SYSTEM_PROMPT, buildUserPrompt } from "@/lib/prompt";
import { validateInputs, validKeyFormat } from "@/lib/validate";
import { checkRateLimit, clientIp } from "@/lib/ratelimit";

export const runtime = "nodejs";

type Body = {
  cvText?: string;
  jobRole?: string;
  jobDescription?: string;
  provider?: Provider;
  apiKey?: string;
};

function isQuotaError(e: unknown): boolean {
  const msg = (e instanceof Error ? e.message : String(e)).toLowerCase();
  return (
    msg.includes("429") ||
    msg.includes("resource_exhausted") ||
    msg.includes("quota") ||
    msg.includes("rate limit")
  );
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });
  }

  const { cvText, jobRole, jobDescription, provider, apiKey } = body;

  const inputErr = validateInputs(cvText, jobRole, jobDescription);
  if (inputErr) return NextResponse.json({ error: inputErr }, { status: 400 });

  const usingByok = !!apiKey;
  if (usingByok) {
    if (!provider || !PROVIDERS.includes(provider)) {
      return NextResponse.json({ error: "Penyedia tidak valid." }, { status: 400 });
    }
    if (!validKeyFormat(provider, apiKey!)) {
      return NextResponse.json(
        { error: "Format kunci API tidak sesuai dengan penyedia." },
        { status: 400 },
      );
    }
  } else {
    // Only the free host key is rate-limited; BYOK users spend their own quota.
    const limit = await checkRateLimit(clientIp(req));
    if (!limit.ok) {
      return NextResponse.json({ needKey: true, reason: limit.reason }, { status: 429 });
    }
  }

  try {
    const { model } = resolveModel(
      usingByok ? { provider: provider!, apiKey: apiKey! } : undefined,
    );
    const { object } = await generateObject({
      model,
      schema: analysisSchema,
      system: SYSTEM_PROMPT,
      prompt: buildUserPrompt(cvText!, jobRole!, jobDescription),
      temperature: 0,
    });
    return NextResponse.json({ result: buildResult(object) });
  } catch (e) {
    if (e instanceof HostKeyMissingError) {
      return NextResponse.json({ needKey: true, reason: "nohostkey" }, { status: 503 });
    }
    if (!usingByok && isQuotaError(e)) {
      return NextResponse.json({ needKey: true, reason: "quota" }, { status: 429 });
    }
    // Never log the user's key. For BYOK, log nothing that could echo the key.
    if (usingByok) console.error("byok analyze failed");
    else console.error("host analyze failed:", (e instanceof Error ? e.message : "").slice(0, 200));
    return NextResponse.json(
      {
        error: usingByok
          ? "Gagal memanggil model dengan kunci API Anda. Periksa kunci atau kuota Anda."
          : "Analisis gagal. Silakan coba lagi.",
      },
      { status: 500 },
    );
  }
}
