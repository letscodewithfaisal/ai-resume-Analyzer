
import type { FC } from "react";

interface ScoreBadgeProps {
  score: number;
}

const ScoreBadge: FC<ScoreBadgeProps> = ({ score }) => {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));

  const config =
    safeScore >= 70
      ? {
          label: "Strong",
          styles:
            "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300",
        }
      : safeScore >= 50
        ? {
            label: "Good Start",
            styles:
              "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300",
          }
        : {
            label: "Needs Work",
            styles:
              "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300",
          };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${config.styles}`}
    >
      {config.label}
    </span>
  );
};

export default ScoreBadge;
