import type { Provider } from "./llm";

/** Cap per field to stop token-drain abuse (spec Q11). */
export const MAX_CHARS = 20000;
export const MAX_ROLE_CHARS = 120;

/** Returns an error message (Bahasa) or null when inputs are acceptable. */
export function validateInputs(
  cvText: unknown,
  jobRole: unknown,
  jobDescription?: unknown,
): string | null {
  if (typeof cvText !== "string" || !cvText.trim()) return "Teks CV kosong atau gagal dibaca.";
  if (typeof jobRole !== "string" || !jobRole.trim()) return "Posisi yang dituju wajib diisi.";
  if (jobRole.length > MAX_ROLE_CHARS) return `Posisi terlalu panjang (maksimal ${MAX_ROLE_CHARS} karakter).`;
  if (cvText.length > MAX_CHARS) return `CV terlalu panjang (maksimal ${MAX_CHARS} karakter).`;
  if (typeof jobDescription === "string" && jobDescription.length > MAX_CHARS)
    return `Deskripsi terlalu panjang (maksimal ${MAX_CHARS} karakter).`;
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
