"use client";

/**
 * Extract plain text from a CV file (PDF or DOCX) in the browser, so the raw
 * file never reaches the server. Runs at analysis time (on submit), not on pick.
 * Empty string = no text layer (e.g. scanned PDF) -> caller asks for another file.
 */

export type FileKind = "pdf" | "docx";

export const ACCEPT = ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export function fileKind(file: File): FileKind | null {
  const name = file.name.toLowerCase();
  if (file.type === "application/pdf" || name.endsWith(".pdf")) return "pdf";
  if (
    name.endsWith(".docx") ||
    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  )
    return "docx";
  return null;
}

/** Thrown when the file is neither PDF nor DOCX. */
export class UnsupportedFileError extends Error {
  constructor() {
    super("UNSUPPORTED");
    this.name = "UnsupportedFileError";
  }
}

export async function extractText(file: File): Promise<string> {
  const kind = fileKind(file);
  if (!kind) throw new UnsupportedFileError();
  const buf = await file.arrayBuffer();

  if (kind === "pdf") {
    const { extractText: ex, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(new Uint8Array(buf));
    const { text } = await ex(pdf, { mergePages: true });
    return text.trim();
  }

  // docx
  // @ts-expect-error - browser build ships no type declarations
  const mammoth = await import("mammoth/mammoth.browser.js");
  const { value } = await (mammoth.default ?? mammoth).extractRawText({ arrayBuffer: buf });
  return (value as string).trim();
}
