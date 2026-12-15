
import { useEffect, useRef, useState } from "react";

const ScoreGauge = ({ score = 75 }: { score: number }) => {
  const [progress, setProgress] = useState(0);
  const pathRef = useRef<SVGPathElement>(null);

  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));

  const scoreConfig =
    safeScore >= 70
      ? {
          color: "#10b981",
          label: "Strong Resume",
          textColor: "text-emerald-600 dark:text-emerald-400",
          background:
            "bg-emerald-50 dark:bg-emerald-500/10",
        }
      : safeScore >= 50
        ? {
            color: "#f59e0b",
            label: "Good Progress",
            textColor: "text-amber-600 dark:text-amber-400",
            background:
              "bg-amber-50 dark:bg-amber-500/10",
          }
        : {
            color: "#f43f5e",
            label: "Needs Improvement",
            textColor: "text-rose-600 dark:text-rose-400",
            background:
              "bg-rose-50 dark:bg-rose-500/10",
          };

  const pathLength = useRef(0);

  useEffect(() => {
    if (pathRef.current) {
      pathLength.current = pathRef.current.getTotalLength();
      setProgress(0);

      const animationFrame = requestAnimationFrame(() => {
        setProgress(safeScore);
      });

      return () => cancelAnimationFrame(animationFrame);
    }
  }, [safeScore]);

  const dashOffset =
    pathLength.current * (1 - progress / 100);

  return (
    <div className="flex w-full flex-col items-center justify-center">
      <div className="relative w-full max-w-57.5">
        <svg
          viewBox="0 0 200 118"
          className="h-auto w-full overflow-visible"
          role="img"
          aria-label={`Resume score: ${safeScore} out of 100`}
        >
          {/* Background arc */}
          <path
            d="M25,100 A75,75 0 0,1 175,100"
            fill="none"
            stroke="currentColor"
            className="text-slate-200 dark:text-white/10"
            strokeWidth="15"
            strokeLinecap="round"
          />

          {/* Score arc */}
          <path
            ref={pathRef}
            d="M25,100 A75,75 0 0,1 175,100"
            fill="none"
            stroke={scoreConfig.color}
            strokeWidth="15"
            strokeLinecap="round"
            strokeDasharray={pathLength.current}
            strokeDashoffset={dashOffset}
            style={{
              transition:
                "stroke-dashoffset 1200ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          />
        </svg>

        {/* Score content */}
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-0">
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {safeScore}
            </span>

            <span className="text-sm font-semibold text-slate-400">
              /100
            </span>
          </div>

          <span
            className={`mt-2 rounded-full px-3 py-1 text-xs font-bold ${scoreConfig.background} ${scoreConfig.textColor}`}
          >
            {scoreConfig.label}
          </span>
        </div>
      </div>

      <p className="mt-4 text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
        Overall Resume Score
      </p>
    </div>
  );
};

export default ScoreGauge;
