
import React from "react";

interface Suggestion {
  type: "good" | "improve";
  tip: string;
}

interface ATSProps {
  score: number;
  suggestions: Suggestion[];
}

const ATS: React.FC<ATSProps> = ({ score, suggestions }) => {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));

  const scoreConfig =
    safeScore >= 70
      ? {
          title: "Strong ATS Compatibility",
          subtitle: "Your resume has a solid foundation.",
          description:
            "Your resume appears to follow several important ATS-friendly practices. A few refinements can make it even stronger.",
          color: "text-emerald-600 dark:text-emerald-400",
          bar: "bg-emerald-500",
          background:
            "bg-emerald-50 dark:bg-emerald-500/10",
          border:
            "border-emerald-200 dark:border-emerald-500/20",
          icon: "✓",
        }
      : safeScore >= 50
        ? {
            title: "Moderate ATS Compatibility",
            subtitle: "Your resume has room to improve.",
            description:
              "Your resume has some ATS-friendly elements, but addressing the improvement suggestions could strengthen its compatibility.",
            color: "text-amber-600 dark:text-amber-400",
            bar: "bg-amber-500",
            background:
              "bg-amber-50 dark:bg-amber-500/10",
            border:
              "border-amber-200 dark:border-amber-500/20",
            icon: "!",
          }
        : {
            title: "ATS Compatibility Needs Work",
            subtitle: "Let's strengthen your resume.",
            description:
              "Your resume may have formatting, content, or keyword-related weaknesses. Start with the improvement suggestions below.",
            color: "text-rose-600 dark:text-rose-400",
            bar: "bg-rose-500",
            background:
              "bg-rose-50 dark:bg-rose-500/10",
            border:
              "border-rose-200 dark:border-rose-500/20",
            icon: "!",
          };

  const strengths = suggestions.filter(
    (suggestion) => suggestion.type === "good"
  );

  const improvements = suggestions.filter(
    (suggestion) => suggestion.type === "improve"
  );

  return (
    <section className="w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-colors dark:border-white/10 dark:bg-[#11111b]">

      {/* Header */}
      <div className="border-b border-slate-200 p-6 sm:p-8 dark:border-white/10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded-lg bg-violet-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                ATS Analysis
              </span>

              <span className="text-xs text-slate-400">
                Resume compatibility
              </span>
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Applicant Tracking System
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
              Understand how well your resume follows common ATS-friendly
              practices and identify areas that deserve attention.
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/3">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl font-bold ${scoreConfig.background} ${scoreConfig.color}`}
            >
              {scoreConfig.icon}
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Your ATS score
              </p>

              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  {safeScore}
                </span>
                <span className="text-sm font-medium text-slate-400">
                  / 100
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Score progress */}
        <div className="mt-8">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className={`text-sm font-bold ${scoreConfig.color}`}>
              {scoreConfig.title}
            </span>

            <span className="text-xs font-medium text-slate-400">
              {safeScore}% compatibility indicator
            </span>
          </div>

          <div
            className="h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10"
            role="progressbar"
            aria-label="ATS compatibility score"
            aria-valuenow={safeScore}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={`h-full rounded-full transition-all duration-1000 ease-out ${scoreConfig.bar}`}
              style={{ width: `${safeScore}%` }}
            />
          </div>

          <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
            {scoreConfig.description}
          </p>
        </div>
      </div>

      {/* Score interpretation */}
      <div className="grid grid-cols-1 gap-3 border-b border-slate-200 p-6 sm:grid-cols-3 sm:p-8 dark:border-white/10">
        <div className="rounded-2xl border border-rose-100 bg-rose-50/70 p-4 dark:border-rose-500/15 dark:bg-rose-500/6">
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
              Needs attention
            </span>
          </div>
          <p className="text-xl font-bold text-slate-800 dark:text-white">
            0–49
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Focus on essential resume improvements.
          </p>
        </div>

        <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-4 dark:border-amber-500/15 dark:bg-amber-500/6">
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              Moderate
            </span>
          </div>
          <p className="text-xl font-bold text-slate-800 dark:text-white">
            50–69
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Refine your resume to improve compatibility.
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 dark:border-emerald-500/15 dark:bg-emerald-500/6">
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              Strong
            </span>
          </div>
          <p className="text-xl font-bold text-slate-800 dark:text-white">
            70–100
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Your resume follows many ATS-friendly practices.
          </p>
        </div>
      </div>

      {/* Suggestions */}
      <div className="grid grid-cols-1 gap-6 p-6 sm:p-8 lg:grid-cols-2">

        {/* Strengths */}
        <div className="overflow-hidden rounded-2xl border border-emerald-200 dark:border-emerald-500/20">
          <div className="flex items-center justify-between gap-3 border-b border-emerald-200 bg-emerald-50 px-5 py-4 dark:border-emerald-500/20 dark:bg-emerald-500/8">
            <div>
              <h3 className="font-bold text-emerald-800 dark:text-emerald-300">
                What's working well
              </h3>
              <p className="mt-1 text-xs text-emerald-700/80 dark:text-emerald-400/80">
                Strengths identified in your resume
              </p>
            </div>

            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              {strengths.length}
            </span>
          </div>

          <div className="space-y-3 p-5">
            {strengths.length > 0 ? (
              strengths.map((suggestion, index) => (
                <div
                  key={`good-${index}`}
                  className="flex items-start gap-3 rounded-xl bg-emerald-50/60 p-3 dark:bg-emerald-500/5"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                    ✓
                  </span>

                  <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">
                    {suggestion.tip}
                  </p>
                </div>
              ))
            ) : (
              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-white/3 dark:text-slate-400">
                No specific strengths were identified in this analysis.
              </p>
            )}
          </div>
        </div>

        {/* Improvements */}
        <div className="overflow-hidden rounded-2xl border border-amber-200 dark:border-amber-500/20">
          <div className="flex items-center justify-between gap-3 border-b border-amber-200 bg-amber-50 px-5 py-4 dark:border-amber-500/20 dark:bg-amber-500/8">
            <div>
              <h3 className="font-bold text-amber-800 dark:text-amber-300">
                What needs fixing
              </h3>
              <p className="mt-1 text-xs text-amber-700/80 dark:text-amber-400/80">
                Areas to improve in your resume
              </p>
            </div>

            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
              {improvements.length}
            </span>
          </div>

          <div className="space-y-3 p-5">
            {improvements.length > 0 ? (
              improvements.map((suggestion, index) => (
                <div
                  key={`improve-${index}`}
                  className="flex items-start gap-3 rounded-xl bg-amber-50/60 p-3 dark:bg-amber-500/5"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-100 text-sm font-bold text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                    !
                  </span>

                  <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">
                    {suggestion.tip}
                  </p>
                </div>
              ))
            ) : (
              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-white/3 dark:text-slate-400">
                No specific improvement suggestions were returned. Continue
                reviewing your resume for role-specific relevance.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Footer note */}
      <div className="border-t border-slate-200 bg-slate-50/70 px-6 py-5 dark:border-white/10 dark:bg-white/2 sm:px-8">
        <p className="text-xs leading-6 text-slate-500 dark:text-slate-400">
          <strong className="text-slate-700 dark:text-slate-300">
            Important:
          </strong>{" "}
          This is an AI-generated compatibility estimate based on common
          ATS-friendly practices, not an official score from an employer's
          Applicant Tracking System. Actual screening results vary by employer,
          job description, and ATS software.
        </p>
      </div>
    </section>
  );
};

export default ATS;
