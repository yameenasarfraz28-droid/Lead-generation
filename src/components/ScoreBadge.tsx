const TIER_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  excellent: { bg: "bg-signal/20", text: "text-signal", label: "Excellent prospect" },
  good: { bg: "bg-amber/20", text: "text-amber", label: "Good prospect" },
  possible: { bg: "bg-line/20", text: "text-paper/70", label: "Possible prospect" },
  ignore: { bg: "bg-red/20", text: "text-red", label: "Low priority" },
};

export default function ScoreBadge({ tier, score }: { tier: string; score: number }) {
  const s = TIER_STYLES[tier] ?? TIER_STYLES.possible;
  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${s.bg}`}>
      <span className={`font-mono text-sm font-medium ${s.text}`}>{score}</span>
      <span className={`text-xs ${s.text}`}>{s.label}</span>
    </div>
  );
}
