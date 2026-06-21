import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import type { LanguageModel } from "ai";

export type Provider = "google" | "anthropic" | "openai";
export const PROVIDERS: Provider[] = ["google", "anthropic", "openai"];

/** Default model per provider. Host default is overridable via LLM_MODEL env. */
export const DEFAULT_MODELS: Record<Provider, string> = {
  google: "gemini-2.5-flash",
  anthropic: "claude-haiku-4-5",
  openai: "gpt-4.1-mini",
};

/** Raised when no BYOK key is given and the host has no key configured. */
export class HostKeyMissingError extends Error {
  constructor() {
    super("No host API key configured");
    this.name = "HostKeyMissingError";
  }
}

function hostKey(provider: Provider): string | undefined {
  switch (provider) {
    case "google":
      return process.env.GEMINI_API_KEY ?? process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    case "anthropic":
      return process.env.ANTHROPIC_API_KEY;
    case "openai":
      return process.env.OPENAI_API_KEY;
  }
}

function makeModel(provider: Provider, apiKey: string, model: string): LanguageModel {
  switch (provider) {
    case "google":
      return createGoogleGenerativeAI({ apiKey })(model);
    case "anthropic":
      return createAnthropic({ apiKey })(model);
    case "openai":
      return createOpenAI({ apiKey })(model);
  }
}

/**
 * Resolve which model to call. With a BYOK key, use the user's provider+key.
 * Otherwise use the host provider/key from env (default Gemini). Throws
 * HostKeyMissingError when there is neither — caller turns that into a BYOK prompt.
 */
export function resolveModel(byok?: { provider: Provider; apiKey: string }): {
  model: LanguageModel;
  usingHostKey: boolean;
} {
  if (byok?.apiKey) {
    return {
      model: makeModel(byok.provider, byok.apiKey, DEFAULT_MODELS[byok.provider]),
      usingHostKey: false,
    };
  }
  const provider = (process.env.LLM_PROVIDER as Provider) || "google";
  const key = hostKey(provider);
  if (!key) throw new HostKeyMissingError();
  const model = process.env.LLM_MODEL || DEFAULT_MODELS[provider];
  return { model: makeModel(provider, key, model), usingHostKey: true };
}
