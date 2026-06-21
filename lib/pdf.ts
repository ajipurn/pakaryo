"use client";

import { extractText, getDocumentProxy } from "unpdf";

/**
 * Extract a PDF's text layer in the browser (spec Q4) so the raw file never
 * reaches the server. Returns trimmed text; empty string means no text layer
 * (scanned/image PDF) — caller should fall back to manual paste.
 */
export async function extractPdfText(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const pdf = await getDocumentProxy(new Uint8Array(buf));
  const { text } = await extractText(pdf, { mergePages: true });
  return text.trim();
}
