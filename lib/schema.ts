import { z } from "zod";

/**
 * Fixed rubric weights (spec Q13). The LLM scores each dimension 0-100; the
 * overall score is computed here from these constant weights so the result is
 * reproducible and never depends on LLM-chosen weighting.
 */
export const DIMENSIONS = [
  { key: "skills", label: "Keahlian", weight: 40 },
  { key: "experience", label: "Pengalaman", weight: 35 },
  { key: "education", label: "Pendidikan", weight: 10 },
  { key: "ats", label: "ATS / Kata Kunci", weight: 15 },
] as const;

export type DimensionKey = (typeof DIMENSIONS)[number]["key"];

const dimensionResult = z.object({
  key: z.enum(["skills", "experience", "education", "ats"]),
  score: z.number().min(0).max(100).describe("Skor kecocokan dimensi ini, 0-100."),
  matched: z.array(z.string()).describe("Hal dari CV yang cocok dengan syarat lowongan."),
  missing: z.array(z.string()).describe("Syarat lowongan yang belum terpenuhi CV."),
  note: z.string().describe("Penjelasan singkat alasan skor dimensi ini."),
});

/** Shape the LLM must return (overallScore is computed by us, not the model). */
export const analysisSchema = z.object({
  dimensions: z.array(dimensionResult).length(4),
  topGaps: z
    .array(
      z.object({
        gap: z.string(),
        whyItMatters: z.string(),
        howToFix: z.string(),
      }),
    )
    .min(1)
    .max(5)
    .describe("3-5 kesenjangan paling penting beserta cara memperbaikinya."),
  summary: z.string().describe("Vonis 1-2 kalimat tentang kecocokan keseluruhan."),
});

export type Analysis = z.infer<typeof analysisSchema>;

/** Final response sent to the client: model output + computed overall + labels/weights. */
export type AnalysisResult = {
  overallScore: number;
  dimensions: {
    key: DimensionKey;
    label: string;
    weight: number;
    score: number;
    matched: string[];
    missing: string[];
    note: string;
  }[];
  topGaps: Analysis["topGaps"];
  summary: string;
};

/** Compute overall from fixed weights and attach labels. Enforces the rubric. */
export function buildResult(a: Analysis): AnalysisResult {
  const byKey = new Map(a.dimensions.map((d) => [d.key, d]));
  const dimensions = DIMENSIONS.map((def) => {
    const d = byKey.get(def.key);
    return {
      key: def.key,
      label: def.label,
      weight: def.weight,
      score: d?.score ?? 0,
      matched: d?.matched ?? [],
      missing: d?.missing ?? [],
      note: d?.note ?? "",
    };
  });
  const totalWeight = DIMENSIONS.reduce((s, d) => s + d.weight, 0);
  const overallScore = Math.round(
    dimensions.reduce((s, d) => s + d.score * d.weight, 0) / totalWeight,
  );
  return { overallScore, dimensions, topGaps: a.topGaps, summary: a.summary };
}
