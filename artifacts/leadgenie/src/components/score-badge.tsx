import { cn } from "@/lib/utils";

type ScoreLabel = "hot" | "warm" | "cold" | null | undefined;

interface ScoreBadgeProps {
  label: ScoreLabel;
  score?: number | null;
  size?: "sm" | "md" | "lg";
}

export function scoreLabelColor(label: ScoreLabel) {
  if (label === "hot") return "text-rose-400 bg-rose-500/10 border-rose-500/30";
  if (label === "warm") return "text-amber-400 bg-amber-500/10 border-amber-500/30";
  if (label === "cold") return "text-blue-400 bg-blue-500/10 border-blue-500/30";
  return "text-muted-foreground bg-secondary border-border";
}

export function ScoreBadge({ label, score, size = "sm" }: ScoreBadgeProps) {
  const color = scoreLabelColor(label);
  const sizeClass = size === "sm" ? "text-xs px-2 py-0.5" : "text-sm px-3 py-1";
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border font-semibold uppercase tracking-wide", color, sizeClass)}>
      {label ?? "pending"}
      {score != null && <span className="opacity-70">· {score}</span>}
    </span>
  );
}

export function ScoreCircle({ score, label }: { score: number | null | undefined; label: ScoreLabel }) {
  const ringColor =
    label === "hot" ? "stroke-rose-500" :
    label === "warm" ? "stroke-amber-500" :
    label === "cold" ? "stroke-blue-500" :
    "stroke-muted-foreground";

  const textColor =
    label === "hot" ? "text-rose-400" :
    label === "warm" ? "text-amber-400" :
    label === "cold" ? "text-blue-400" :
    "text-muted-foreground";

  const pct = score != null ? score / 100 : 0;
  const circumference = 2 * Math.PI * 40;
  const dashOffset = circumference * (1 - pct);

  return (
    <div className="relative inline-flex items-center justify-center w-28 h-28">
      <svg className="absolute inset-0 -rotate-90" width="112" height="112" viewBox="0 0 112 112">
        <circle cx="56" cy="56" r="40" fill="none" stroke="currentColor" strokeWidth="8" className="text-secondary" />
        <circle
          cx="56" cy="56" r="40" fill="none" strokeWidth="8" strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className={ringColor}
          style={{ transition: "stroke-dashoffset 1s ease" }}
        />
      </svg>
      <div className="flex flex-col items-center">
        <span className={cn("text-3xl font-black", textColor)}>{score ?? "—"}</span>
        <span className="text-xs text-muted-foreground">/100</span>
      </div>
    </div>
  );
}
