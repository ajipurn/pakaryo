export function scoreColor(value: number): string {
  if (value >= 75) return "text-emerald-500";
  if (value >= 50) return "text-amber-500";
  return "text-rose-500";
}

export function ScoreRing({ value, size = 168 }: { value: number; size?: number }) {
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.max(0, Math.min(100, value)) / 100);
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-muted"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className={`${scoreColor(value)} stroke-current transition-[stroke-dashoffset] duration-700`}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className={`text-4xl font-bold ${scoreColor(value)}`}>{value}</span>
        <span className="text-xs text-muted-foreground">dari 100</span>
      </div>
    </div>
  );
}
