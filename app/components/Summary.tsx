
import ScoreGauge from "~/components/ScoreGauge";

type CategoryProps = {
    title: string;
    score: number;
    description: string;
};

const getScoreStyle = (score: number) => {
    if (score >= 75) {
        return {
            color: "text-emerald-600 dark:text-emerald-400",
            bar: "bg-emerald-500",
            label: "Strong",
        };
    }

    if (score >= 50) {
        return {
            color: "text-amber-600 dark:text-amber-400",
            bar: "bg-amber-500",
            label: "Needs attention",
        };
    }

    return {
        color: "text-rose-600 dark:text-rose-400",
        bar: "bg-rose-500",
        label: "Needs improvement",
    };
};

const Category = ({ title, score, description }: CategoryProps) => {
    const safeScore = Math.min(100, Math.max(0, Number(score) || 0));
    const style = getScoreStyle(safeScore);

    return (
        <div className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-slate-900/70">
            <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                    <h3 className="text-base font-bold text-slate-800 dark:text-white">
                        {title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {description}
                    </p>
                </div>

                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${style.color} bg-slate-100 dark:bg-white/5`}>
                    {style.label}
                </span>
            </div>

            <div className="mb-3 flex items-end gap-1">
                <span className={`text-3xl font-extrabold tracking-tight ${style.color}`}>
                    {safeScore}
                </span>
                <span className="mb-1 text-sm font-medium text-slate-400">
                    /100
                </span>
            </div>

            <div
                className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                role="progressbar"
                aria-label={`${title} score`}
                aria-valuenow={safeScore}
                aria-valuemin={0}
                aria-valuemax={100}
            >
                <div
                    className={`h-full rounded-full transition-all duration-1000 ease-out ${style.bar}`}
                    style={{ width: `${safeScore}%` }}
                />
            </div>
        </div>
    );
};

const Summary = ({ feedback }: { feedback: Feedback }) => {
    const overallScore = Math.min(
        100,
        Math.max(0, Number(feedback.overallScore) || 0)
    );

    const overallStyle = getScoreStyle(overallScore);

    return (
        <section className="w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-slate-950">
            {/* Header */}
            <div className="border-b border-slate-200 bg-linear-to-r from-violet-50 via-white to-fuchsia-50 p-6 dark:border-white/10 dark:from-violet-950/30 dark:via-slate-950 dark:to-fuchsia-950/20 sm:p-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-violet-700 dark:border-violet-400/20 dark:bg-violet-400/10 dark:text-violet-300">
                            <span className="h-2 w-2 rounded-full bg-violet-500" />
                            Resume overview
                        </span>

                        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                            Your Resume Score
                        </h2>

                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
                            See how your resume performs across four important
                            areas of professional resume quality.
                        </p>
                    </div>
                </div>

                {/* Overall score */}
                <div className="flex flex-col items-center gap-6 rounded-2xl border border-violet-200/70 bg-white/80 p-5 shadow-sm dark:border-violet-400/10 dark:bg-white/3 sm:flex-row sm:p-6">
                    <div className="flex shrink-0 items-center justify-center">
                        <ScoreGauge score={overallScore} />
                    </div>

                    <div className="min-w-0 flex-1 text-center sm:text-left">
                        <p className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Overall performance
                        </p>

                        <div className="mt-2 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                                {overallScore}/100
                            </span>

                            <span className={`rounded-full px-3 py-1 text-xs font-bold ${overallStyle.color} bg-slate-100 dark:bg-white/5`}>
                                {overallStyle.label}
                            </span>
                        </div>

                        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-400">
                            This score combines your resume's content,
                            structure, skills, and tone and writing style.
                            Review the category breakdown below to understand
                            where your resume performs well and where it can
                            improve.
                        </p>
                    </div>
                </div>
            </div>

            {/* Category scores */}
            <div className="p-5 sm:p-7">
                <div className="mb-5">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        Score breakdown
                    </h3>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        A closer look at the four areas behind your overall score.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Category
                        title="Content"
                        score={feedback.content.score}
                        description="Experience and achievements"
                    />

                    <Category
                        title="Structure"
                        score={feedback.structure.score}
                        description="Layout and organization"
                    />

                    <Category
                        title="Skills"
                        score={feedback.skills.score}
                        description="Relevant skills and keywords"
                    />

                    <Category
                        title="Tone & Style"
                        score={feedback.toneAndStyle.score}
                        description="Clarity and professionalism"
                    />
                </div>
            </div>
        </section>
    );
};

export default Summary;
