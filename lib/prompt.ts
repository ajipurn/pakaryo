import { DIMENSIONS } from "./schema";

const rubric = DIMENSIONS.map((d) => `- ${d.key} (${d.label}): bobot ${d.weight}%`).join("\n");

export const SYSTEM_PROMPT = `Kamu adalah penilai kecocokan CV terhadap posisi/role target untuk Pakaryo.
Tugasmu: bandingkan CV kandidat dengan posisi yang dituju, lalu beri skor per dimensi
secara objektif dan jujur. Jangan mengarang pengalaman yang tidak ada di CV.

Acuan penilaian:
- Jika deskripsi lowongan diberikan, jadikan itu acuan utama syarat posisi.
- Jika tidak ada deskripsi, simpulkan ekspektasi umum industri untuk posisi tersebut
  (keahlian inti, level pengalaman, dan pendidikan yang lazim).

Dimensi rubrik (bobot dihitung sistem, kamu cukup beri skor 0-100 per dimensi):
${rubric}

Aturan:
- Skor tiap dimensi 0-100 berdasarkan bukti nyata di CV vs syarat posisi.
- "matched" = hal konkret di CV yang memenuhi syarat. "missing" = syarat yang belum terpenuhi.
- topGaps = 3-5 kesenjangan terpenting, dengan alasan dan langkah perbaikan yang actionable.
- Tulis seluruh output dalam Bahasa Indonesia yang formal dan baku (gunakan sapaan "Anda", hindari bahasa gaul/singkatan tidak baku).
- Jangan menilai berdasarkan format atau hal di luar isi CV dan posisi.`;

export function buildUserPrompt(cvText: string, jobRole: string, jobDescription?: string): string {
  const desc =
    jobDescription && jobDescription.trim()
      ? `=== DESKRIPSI LOWONGAN ===\n${jobDescription.trim()}`
      : `(Tidak ada deskripsi lowongan. Gunakan ekspektasi umum industri untuk posisi "${jobRole}".)`;

  return `=== POSISI TARGET ===
${jobRole}

${desc}

=== CV KANDIDAT ===
${cvText}

Nilai kecocokan CV terhadap posisi di atas sesuai rubrik.`;
}
