
import { cn } from "~/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
} from "~/components/Accordion";

interface CategoryTip {
  type: "good" | "improve";
  tip: string;
  explanation: string;
}

interface CategoryData {
  score: number;
  tips: CategoryTip[];
}

const getScoreStyle = (score: number) => {
  if (score >= 70) {
    return {
      color: "text-emerald-600 dark:text-emerald-400",
      background:
        "bg-emerald-50 dark:bg-emerald-500/10",
      border: "border-emerald-200 dark:border-emerald-500/20",
      progress: "bg-emerald-500",
      label: "Strong",
    };
  }

  if (score >= 40) {
    return {
      color: "text-amber-600 dark:text-amber-400",
      background:
        "bg-amber-50 dark:bg-amber-500/10",
      border: "border-amber-200 dark:border-amber-500/20",
      progress: "bg-amber-500",
      label: "Moderate",
    };
  }

  return {
    color: "text-rose-600 dark:text-rose-400",
    background:
      "bg-rose-50 dark:bg-rose-500/10",
    border: "border-rose-200 dark:border-rose-500/20",
    progress: "bg-rose-500",
    label: "Needs work",
  };
};

const ScoreBadge = ({ score }: { score: number }) => {
  const style = getScoreStyle(score);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold",
        style.background,
        style.border,
        style.color
      )}
    >
      {score}/100
    </span>
  );
};

const CategoryHeader = ({
  title,
  categoryScore,
  description,
  icon,
}: {
  title: string;
  categoryScore: number;
  description: string;
  icon: string;
}) => {
  const style = getScoreStyle(categoryScore);
  const safeScore = Math.max(
    0,
    Math.min(100, Number(categoryScore) || 0)
  );

  return (
    <div className="flex w-full flex-col gap-4 py-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-4">
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl",
            style.background
          )}
        >
          {icon}
        </div>

        <div className="min-w-0">
          <h3 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">
            {title}
          </h3>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {description}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:justify-end">
        <span
          className={cn(
            "hidden text-xs font-semibold sm:inline",
            style.color
          )}
        >
          {style.label}
        </span>

        <ScoreBadge score={safeScore} />
      </div>
    </div>
  );
};

const CategoryContent = ({
  tips,
}: {
  tips: CategoryTip[];
}) => {
  const strengths = tips.filter(
    (tip) => tip.type === "good"
  );

  const improvements = tips.filter(
    (tip) => tip.type === "improve"
  );

  const TipCard = ({
    tip,
    index,
  }: {
    tip: CategoryTip;
    index: number;
  }) => {
    const isGood = tip.type === "good";

    return (
      <div
        key={`${tip.type}-${index}`}
        className={cn(
          "rounded-2xl border p-4 transition-all duration-200 hover:shadow-sm",
          isGood
            ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/20 dark:bg-emerald-500/5"
            : "border-amber-200 bg-amber-50/60 dark:border-amber-500/20 dark:bg-amber-500/5"
        )}
      >
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold",
              isGood
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                : "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
            )}
          >
            {isGood ? "✓" : "!"}
          </span>

          <div className="min-w-0 flex-1">
            <h4
              className={cn(
                "text-sm font-bold leading-6",
                isGood
                  ? "text-emerald-800 dark:text-emerald-300"
                  : "text-amber-800 dark:text-amber-300"
              )}
            >
              {tip.tip}
            </h4>

            {tip.explanation && (
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                {tip.explanation}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 pt-4">
      {/* Strengths */}
      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
              What's working well
            </h4>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Positive aspects of this category
            </p>
          </div>

          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            {strengths.length}
          </span>
        </div>

        {strengths.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
            {strengths.map((tip, index) => (
              <TipCard
                key={`good-${index}`}
                tip={tip}
                index={index}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
            No specific strengths were identified in this category.
          </p>
        )}
      </section>

      {/* Improvements */}
      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-amber-700 dark:text-amber-400">
              What needs improvement
            </h4>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Recommendations to strengthen this category
            </p>
          </div>

          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            {improvements.length}
          </span>
        </div>

        {improvements.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
            {improvements.map((tip, index) => (
              <TipCard
                key={`improve-${index}`}
                tip={tip}
                index={index}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
            No specific improvements were suggested for this category.
          </p>
        )}
      </section>
    </div>
  );
};

const Details = ({ feedback }: { feedback: Feedback }) => {
  const categories: {
    id: string;
    title: string;
    description: string;
    icon: string;
    data: CategoryData;
  }[] = [
    {
      id: "tone-style",
      title: "Tone & Style",
      description: "Professional language and writing quality",
      icon: "✍️",
      data: feedback.toneAndStyle,
    },
    {
      id: "content",
      title: "Content",
      description: "Clarity, relevance and impact of your content",
      icon: "📝",
      data: feedback.content,
    },
    {
      id: "structure",
      title: "Structure",
      description: "Organization and readability of your resume",
      icon: "📐",
      data: feedback.structure,
    },
    {
      id: "skills",
      title: "Skills",
      description: "Relevance and presentation of your skills",
      icon: "⚡",
      data: feedback.skills,
    },
  ];

  return (
    <section className="w-full rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-colors sm:p-8 dark:border-white/10 dark:bg-[#11111b]">
      {/* Section heading */}
      <div className="mb-6">
        <div className="mb-2 inline-flex rounded-lg bg-violet-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
          Detailed Analysis
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Understand your resume feedback
        </h2>

        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500 dark:text-slate-400">
          Explore each category to see what's already working,
          understand the weaknesses, and discover exactly what
          you can improve.
        </p>
      </div>

      {/* Category overview */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {categories.map((category) => {
          const style = getScoreStyle(category.data.score);
          const safeScore = Math.max(
            0,
            Math.min(100, Number(category.data.score) || 0)
          );

          return (
            <div
              key={category.id}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xl">{category.icon}</span>

                <span
                  className={cn(
                    "text-lg font-extrabold",
                    style.color
                  )}
                >
                  {safeScore}
                  <span className="text-xs font-medium text-slate-400">
                    /100
                  </span>
                </span>
              </div>

              <h3 className="mt-3 text-sm font-bold text-slate-800 dark:text-white">
                {category.title}
              </h3>

              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-700",
                    style.progress
                  )}
                  style={{ width: `${safeScore}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Expandable category details */}
      <div className="space-y-3">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white">
            Category breakdown
          </h3>

          <span className="text-xs text-slate-400">
            Expand to view details
          </span>
        </div>

        <Accordion>
          {categories.map((category) => (
            <AccordionItem
              key={category.id}
              id={category.id}
            >
              <AccordionHeader itemId={category.id}>
                <CategoryHeader
                  title={category.title}
                  categoryScore={category.data.score}
                  description={category.description}
                  icon={category.icon}
                />
              </AccordionHeader>

              <AccordionContent itemId={category.id}>
                <CategoryContent tips={category.data.tips || []} />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default Details;
