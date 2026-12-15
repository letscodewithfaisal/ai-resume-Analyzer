
import { Link, useNavigate, useParams } from "react-router";
import { useEffect, useState } from "react";
import { supabase } from "~/lib/supabase";
import Summary from "~/components/Summary";
import ATS from "~/components/ATS";
import Details from "~/components/Details";

export const meta = () => [
  { title: "HammerCV | Resume Analysis" },
  {
    name: "description",
    content: "Your detailed ATS resume analysis, strengths and improvement recommendations.",
  },
];

const Resume = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [imageUrl, setImageUrl] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let isMounted = true;
    const createdUrls: string[] = [];

    const loadResume = async () => {
      setIsLoading(true);
      setLoadError("");

      try {
        // 1. Verify authenticated user
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          navigate(`/auth?next=/resume/${id}`);
          return;
        }

        if (!id) {
          throw new Error("Resume ID is missing.");
        }

        // 2. Fetch resume information
        const { data, error: databaseError } = await supabase
          .from("resumes")
          .select("*")
          .eq("id", id)
          .single();

        if (databaseError) {
          throw databaseError;
        }

        if (!data.resume_path) {
          throw new Error("The original resume file could not be found.");
        }

        // 3. Download original PDF
        const {
          data: resumeBlob,
          error: resumeError,
        } = await supabase.storage
          .from("resumes")
          .download(data.resume_path);

        if (resumeError || !resumeBlob) {
          throw resumeError || new Error("Failed to load resume PDF.");
        }

        if (!isMounted) return;

        const newResumeUrl = URL.createObjectURL(resumeBlob);
        createdUrls.push(newResumeUrl);
        setResumeUrl(newResumeUrl);

        // 4. Load preview image separately.
        // A missing preview should not prevent the analysis from loading.
        if (data.image_path) {
          const {
            data: imageBlob,
            error: imageError,
          } = await supabase.storage
            .from("resumes")
            .download(data.image_path);

          if (!imageError && imageBlob && isMounted) {
            const newImageUrl = URL.createObjectURL(imageBlob);
            createdUrls.push(newImageUrl);
            setImageUrl(newImageUrl);
          } else if (imageError) {
            console.warn("Resume preview image unavailable:", imageError);
          }
        }

        if (!isMounted) return;

        // 5. Set analysis feedback
        if (!data.feedback) {
          throw new Error("No analysis feedback was found for this resume.");
        }

        setFeedback(data.feedback as Feedback);

        console.log("Resume loaded successfully:", data);
      } catch (error) {
        console.error("Error loading resume:", error);

        if (isMounted) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Unable to load your resume analysis."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadResume();

    // Clean up temporary file URLs
    return () => {
      isMounted = false;
      createdUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [id, navigate]);

  // Return to the previous page, or homepage if there is no useful history
  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  const atsScore = feedback?.ATS?.score ?? 0;
  const overallScore = feedback?.overallScore ?? 0;

  const getScoreLabel = (score: number) => {
    if (score >= 90) return "Excellent";
    if (score >= 80) return "Strong";
    if (score >= 70) return "Good";
    if (score >= 60) return "Average";
    if (score >= 40) return "Needs improvement";
    return "Needs attention";
  };

  const strengths = feedback
    ? [
        {
          category: "ATS Compatibility",
          tips: feedback.ATS.tips.filter((tip) => tip.type === "good"),
        },
        {
          category: "Content",
          tips: feedback.content.tips.filter((tip) => tip.type === "good"),
        },
        {
          category: "Structure",
          tips: feedback.structure.tips.filter((tip) => tip.type === "good"),
        },
        {
          category: "Skills",
          tips: feedback.skills.tips.filter((tip) => tip.type === "good"),
        },
        {
          category: "Tone & Style",
          tips: feedback.toneAndStyle.tips.filter((tip) => tip.type === "good"),
        },
      ].flatMap((group) =>
        group.tips.map((tip) => ({
          category: group.category,
          tip: tip.tip,
        }))
      )
    : [];

  const improvements = feedback
    ? [
        {
          category: "ATS Compatibility",
          tips: feedback.ATS.tips.filter((tip) => tip.type === "improve"),
        },
        {
          category: "Content",
          tips: feedback.content.tips.filter((tip) => tip.type === "improve"),
        },
        {
          category: "Structure",
          tips: feedback.structure.tips.filter((tip) => tip.type === "improve"),
        },
        {
          category: "Skills",
          tips: feedback.skills.tips.filter((tip) => tip.type === "improve"),
        },
        {
          category: "Tone & Style",
          tips: feedback.toneAndStyle.tips.filter((tip) => tip.type === "improve"),
        },
      ].flatMap((group) =>
        group.tips.map((tip) => ({
          category: group.category,
          tip: tip.tip,
        }))
      )
    : [];

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#f7f7fc] text-slate-900 dark:bg-[#0b0b12] dark:text-white">

      {/* TOP NAVIGATION */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-xl dark:border-white/10 dark:bg-[#10101b]/90">
        <div className="flex w-full items-center justify-between gap-3 px-4 py-3 sm:px-6 xl:px-9">

          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-violet-500/10"
            >
              <span className="text-lg">←</span>
              <span>Back</span>
            </button>

            <Link
              to="/"
              className="hidden items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-violet-600 sm:inline-flex dark:text-slate-400 dark:hover:text-violet-300"
            >
              <span>Home</span>
            </Link>
          </div>

          <Link
            to="/"
            className="flex items-center gap-2 text-lg font-black tracking-tight text-slate-900 dark:text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-violet-600 to-fuchsia-500 text-white shadow-lg shadow-violet-500/20">
              H
            </span>
            <span>HAMMER<span className="text-violet-600 dark:text-violet-400">CV</span></span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:inline-flex dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300">
              Analysis complete
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
              ✦
            </span>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <div className="w-full space-y-6 px-4 py-6 sm:px-6 sm:py-8 xl:px-9">

        {/* PAGE INTRO */}
        <section className="relative overflow-hidden rounded-3xl border border-violet-200/70 bg-linear-to-br from-[#eee9ff] via-[#f7efff] to-[#e6f7ff] p-5 sm:p-7 lg:p-9 dark:border-violet-400/15 dark:from-[#21183d] dark:via-[#21192f] dark:to-[#142436]">
          <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-fuchsia-300/30 blur-3xl dark:bg-fuchsia-500/10" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-cyan-300/30 blur-3xl dark:bg-cyan-500/10" />

          <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/70 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-violet-700 dark:border-violet-300/20 dark:bg-white/5 dark:text-violet-200">
                <span>✦</span>
                AI-powered resume evaluation
              </div>

              <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
                Your Resume
                <span className="block bg-linear-to-r from-violet-600 via-fuchsia-500 to-indigo-500 bg-clip-text text-transparent dark:from-violet-300 dark:via-fuchsia-300 dark:to-indigo-300">
                  Analysis Report
                </span>
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base dark:text-slate-300">
                Understand how your resume performs, discover what makes it
                strong, and find exactly what you can improve to make your next
                application better.
              </p>
            </div>

            <div className="relative flex items-center gap-2 self-start rounded-2xl border border-white/80 bg-white/70 px-4 py-3 shadow-sm dark:border-white/10 dark:bg-white/5 lg:self-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-xl dark:bg-emerald-400/10">
                ✓
              </span>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">
                  Analysis completed
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Your results are ready
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* LOADING STATE */}
        {isLoading && (
          <section className="flex min-h-87.5 flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-8 dark:border-white/10 dark:bg-[#151522]">
            <img
              src="/images/resume-scan-2.gif"
              className="mb-5 w-full max-w-sm"
              alt="Loading resume analysis"
            />
            <h2 className="text-lg font-bold">Loading your analysis...</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Preparing your resume report and preview.
            </p>
          </section>
        )}

        {/* ERROR STATE */}
        {!isLoading && loadError && (
          <section className="rounded-3xl border border-red-200 bg-red-50 p-6 dark:border-red-400/20 dark:bg-red-400/5">
            <h2 className="text-lg font-bold text-red-700 dark:text-red-300">
              Unable to load your resume analysis
            </h2>
            <p className="mt-2 text-sm text-red-600 dark:text-red-200">
              {loadError}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Try again
              </button>
              <Link
                to="/"
                className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-700 dark:border-red-400/20 dark:text-red-200"
              >
                Back to Home
              </Link>
            </div>
          </section>
        )}

        {/* RESULTS */}
        {!isLoading && !loadError && feedback && (
          <>
            {/* SCORE OVERVIEW */}
            <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">

              {/* ATS SCORE */}
              <div className="relative overflow-hidden rounded-3xl border border-violet-200 bg-linear-to-br from-[#f0eaff] to-[#e8e9ff] p-5 sm:p-7 dark:border-violet-400/20 dark:from-[#241a42] dark:to-[#1d2040]">
                <div className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-violet-400/20 blur-3xl" />

                <div className="relative flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-wider text-violet-700 dark:text-violet-200">
                      ATS Compatibility
                    </p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                      How well your resume is prepared for ATS screening.
                    </p>
                  </div>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-600 text-2xl text-white shadow-lg shadow-violet-600/20">
                    ◎
                  </span>
                </div>

                <div className="relative mt-7 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-5xl font-black tracking-tight text-violet-800 dark:text-white sm:text-6xl">
                        {atsScore}
                      </span>
                      <span className="text-lg font-semibold text-violet-600/70 dark:text-violet-200/70">
                        /100
                      </span>
                    </div>
                    <span className="mt-2 inline-flex rounded-full bg-violet-600/10 px-3 py-1 text-xs font-bold text-violet-800 dark:bg-violet-300/10 dark:text-violet-200">
                      {getScoreLabel(atsScore)} ATS readiness
                    </span>
                  </div>
                  <div className="w-full max-w-45 pb-2">
                    <div className="mb-2 flex justify-between text-xs font-semibold text-violet-700 dark:text-violet-200">
                      <span>Compatibility</span>
                      <span>{atsScore}%</span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-violet-200 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-violet-600 to-fuchsia-500 transition-all duration-1000"
                        style={{ width: `${atsScore}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* OVERALL SCORE */}
              <div className="relative overflow-hidden rounded-3xl border border-emerald-200 bg-linear-to-br from-[#e5faf2] to-[#e5f4ff] p-5 sm:p-7 dark:border-emerald-400/20 dark:from-[#15372f] dark:to-[#172c3e]">
                <div className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-emerald-400/20 blur-3xl" />

                <div className="relative flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-200">
                      Overall Resume Score
                    </p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                      Your resume's overall quality across four categories.
                    </p>
                  </div>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-2xl text-white shadow-lg shadow-emerald-600/20">
                    ↗
                  </span>
                </div>

                <div className="relative mt-7 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-5xl font-black tracking-tight text-emerald-800 dark:text-white sm:text-6xl">
                        {overallScore}
                      </span>
                      <span className="text-lg font-semibold text-emerald-700/70 dark:text-emerald-200/70">
                        /100
                      </span>
                    </div>
                    <span className="mt-2 inline-flex rounded-full bg-emerald-600/10 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-300/10 dark:text-emerald-200">
                      {getScoreLabel(overallScore)} overall quality
                    </span>
                  </div>
                  <div className="w-full max-w-45 pb-2">
                    <div className="mb-2 flex justify-between text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                      <span>Resume quality</span>
                      <span>{overallScore}%</span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-emerald-200 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-emerald-500 to-teal-400 transition-all duration-1000"
                        style={{ width: `${overallScore}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* NEXT ACTIONS */}
            <section className="space-y-4">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-400">
                    Your next move
                  </p>
                  <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
                    Turn your results into action
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Choose what you want to do next with your resume.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                <Link
                  to="/improve-resume"
                  className="group relative overflow-hidden rounded-3xl bg-linear-to-br from-[#6941d9] to-[#9b55e8] p-5 text-white shadow-lg shadow-violet-500/15 transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-6"
                >
                  <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/10 blur-2xl transition group-hover:scale-125" />
                  <div className="relative">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-2xl">
                      ✦
                    </span>
                    <h3 className="mt-5 text-xl font-extrabold">
                      Improve Resume
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-white/80">
                      Enhance your existing resume with AI-powered section-wise
                      or full-resume improvements.
                    </p>
                    <div className="mt-5 flex items-center justify-between">
                      <span className="text-sm font-bold">Start improving</span>
                      <span className="text-xl transition group-hover:translate-x-1">→</span>
                    </div>
                  </div>
                </Link>

                <Link
                  to="/make-resume"
                  className="group relative overflow-hidden rounded-3xl bg-linear-to-br from-[#087f80] to-[#19a88e] p-5 text-white shadow-lg shadow-emerald-500/15 transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-6"
                >
                  <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/10 blur-2xl transition group-hover:scale-125" />
                  <div className="relative">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-2xl">
                      ▤
                    </span>
                    <h3 className="mt-5 text-xl font-extrabold">
                      Build New Resume
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-white/80">
                      Create a fresh, professional resume using your career
                      details and suitable templates.
                    </p>
                    <div className="mt-5 flex items-center justify-between">
                      <span className="text-sm font-bold">Build a resume</span>
                      <span className="text-xl transition group-hover:translate-x-1">→</span>
                    </div>
                  </div>
                </Link>

                <Link
                  to="/cover-letter"
                  className="group relative overflow-hidden rounded-3xl bg-linear-to-br from-[#b13d79] to-[#e05b91] p-5 text-white shadow-lg shadow-pink-500/15 transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-6"
                >
                  <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/10 blur-2xl transition group-hover:scale-125" />
                  <div className="relative">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-2xl">
                      ✉
                    </span>
                    <h3 className="mt-5 text-xl font-extrabold">
                      Write Cover Letter
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-white/80">
                      Generate a tailored cover letter to support your next job
                      application.
                    </p>
                    <div className="mt-5 flex items-center justify-between">
                      <span className="text-sm font-bold">Create cover letter</span>
                      <span className="text-xl transition group-hover:translate-x-1">→</span>
                    </div>
                  </div>
                </Link>

              </div>
            </section>

            {/* STRENGTHS AND IMPROVEMENTS */}
            <section className="space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-400">
                  Understand your results
                </p>
                <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
                  Your strengths & improvement areas
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  See what is already working in your resume and what deserves
                  your attention next.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

                {/* STRENGTHS */}
                <div className="rounded-3xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-6 dark:border-emerald-400/20 dark:bg-[#151f1d]">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-xl text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
                      ✓
                    </span>
                    <div>
                      <h3 className="text-lg font-extrabold text-emerald-800 dark:text-emerald-200">
                        Your strengths
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        What your resume is already doing well
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3">
                    {strengths.length > 0 ? (
                      strengths.slice(0, 5).map((item, index) => (
                        <div
                          key={`strength-${index}`}
                          className="flex gap-3 rounded-2xl bg-emerald-50/80 p-3 dark:bg-emerald-400/5"
                        >
                          <span className="mt-0.5 text-emerald-600 dark:text-emerald-300">
                            ✓
                          </span>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                              {item.category}
                            </p>
                            <p className="mt-1 text-sm leading-6 text-slate-700 dark:text-slate-200">
                              {item.tip}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-white/5 dark:text-slate-400">
                        No specific strengths were identified in the feedback.
                        Review the detailed report below for more information.
                      </p>
                    )}
                  </div>
                </div>

                {/* IMPROVEMENTS */}
                <div className="rounded-3xl border border-orange-200 bg-white p-5 shadow-sm sm:p-6 dark:border-orange-400/20 dark:bg-[#211a17]">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-xl text-orange-700 dark:bg-orange-400/10 dark:text-orange-300">
                      ↗
                    </span>
                    <div>
                      <h3 className="text-lg font-extrabold text-orange-800 dark:text-orange-200">
                        What needs improvement
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Areas to focus on before your next application
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3">
                    {improvements.length > 0 ? (
                      improvements.slice(0, 5).map((item, index) => (
                        <div
                          key={`improvement-${index}`}
                          className="flex gap-3 rounded-2xl bg-orange-50/80 p-3 dark:bg-orange-400/5"
                        >
                          <span className="mt-0.5 text-orange-600 dark:text-orange-300">
                            →
                          </span>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wide text-orange-700 dark:text-orange-300">
                              {item.category}
                            </p>
                            <p className="mt-1 text-sm leading-6 text-slate-700 dark:text-slate-200">
                              {item.tip}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-white/5 dark:text-slate-400">
                        No specific improvement recommendations were returned.
                        Review the detailed report below.
                      </p>
                    )}
                  </div>
                </div>

              </div>
            </section>

            {/* CATEGORY SCORES */}
            <section className="space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-400">
                  Performance breakdown
                </p>
                <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
                  Your resume performance
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Explore the scores behind your overall resume rating.
                </p>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#151522]">
                <Summary feedback={feedback} />
              </div>
            </section>

            {/* DETAILED ATS FEEDBACK */}
            <section className="space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-400">
                  Detailed evaluation
                </p>
                <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
                  ATS compatibility report
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Review the ATS-specific findings and recommendations.
                </p>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#151522]">
                <ATS
                  score={feedback.ATS.score || 0}
                  suggestions={feedback.ATS.tips || []}
                />
              </div>
            </section>

            {/* FULL DETAILED FEEDBACK */}
            <section className="space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-400">
                  Recommendations
                </p>
                <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
                  How to make your resume stronger
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Explore each category to understand what to preserve, what to
                  correct, and how to improve it.
                </p>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#151522]">
                <Details feedback={feedback} />
              </div>
            </section>

            {/* RESUME PREVIEW */}
            <section className="space-y-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-400">
                    Original document
                  </p>
                  <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
                    Your uploaded resume
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Open or download the original PDF you submitted for
                    analysis.
                  </p>
                </div>

                {resumeUrl && (
                  <a
                    href={resumeUrl}
                    download="HammerCV-Resume.pdf"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-700"
                  >
                    <span>↓</span>
                    Download Resume
                  </a>
                )}
              </div>

              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-3 shadow-sm dark:border-white/10 dark:bg-[#151522] sm:p-5">
                {imageUrl ? (
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                    title="Open original resume PDF"
                  >
                    <img
                      src={imageUrl}
                      className="mx-auto max-h-250 w-full rounded-xl object-contain"
                      alt="Uploaded resume preview"
                    />
                  </a>
                ) : (
                  <div className="flex min-h-55 flex-col items-center justify-center gap-3 rounded-2xl bg-slate-50 text-center dark:bg-white/5">
                    <span className="text-4xl">📄</span>
                    <p className="font-semibold">PDF preview unavailable</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      You can still open or download your original resume.
                    </p>
                    {resumeUrl && (
                      <a
                        href={resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white"
                      >
                        Open PDF
                      </a>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* BOTTOM ACTION */}
            <section className="rounded-3xl bg-linear-to-r from-violet-700 via-purple-600 to-fuchsia-600 p-6 text-white shadow-xl shadow-violet-500/10 sm:p-8">
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                <div>
                  <h2 className="text-2xl font-black sm:text-3xl">
                    Ready to take the next step?
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-white/80">
                    Use your analysis to create a stronger resume and prepare
                    for your next opportunity.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/improve-resume"
                    className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-violet-700 transition hover:bg-violet-50"
                  >
                    Improve Resume →
                  </Link>
                  <Link
                    to="/make-resume"
                    className="rounded-xl border border-white/40 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
                  >
                    Build New Resume
                  </Link>
                </div>
              </div>
            </section>
          </>
        )}

        {/* FOOTER */}
        <footer className="flex flex-col items-center justify-between gap-2 border-t border-slate-200 py-5 text-center text-xs text-slate-500 sm:flex-row dark:border-white/10 dark:text-slate-400">
          <span>© {new Date().getFullYear()} HammerCV. All rights reserved.</span>
          <span>Build a stronger resume. Move your career forward.</span>
        </footer>
      </div>
    </main>
  );
};

export default Resume;
