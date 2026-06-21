import type { Provider } from "./llm";

/** Cap per field to stop token-drain abuse (spec Q11). */
export const MAX_CHARS = 20000;

/** Returns an error message (Bahasa) or null when inputs are acceptable. */
export function validateInputs(cvText: unknown, jobText: unknown): string | null {
  if (typeof cvText !== "string" || !cvText.trim()) return "Teks CV kosong.";
  if (typeof jobText !== "string" || !jobText.trim()) return "Deskripsi lowongan kosong.";
  if (cvText.length > MAX_CHARS) return `CV terlalu panjang (maks ${MAX_CHARS} karakter).`;
  if (jobText.length > MAX_CHARS) return `Lowongan terlalu panjang (maks ${MAX_CHARS} karakter).`;
  return null;
}

/** Cheap per-provider key-format pre-check so a wrong key fails clearly, not as a 500. */
const KEY_PATTERNS: Record<Provider, RegExp> = {
  google: /^AIza[0-9A-Za-z_-]{20,}$/,
  anthropic: /^sk-ant-[0-9A-Za-z_-]{20,}$/,
  openai: /^sk-[0-9A-Za-z_-]{20,}$/,
};

export function validKeyFormat(provider: Provider, key: string): boolean {
  return KEY_PATTERNS[provider]?.test(key.trim()) ?? false;
}
