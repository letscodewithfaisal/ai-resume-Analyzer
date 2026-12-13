
import type { Route } from "./+types/home";
import { useState, type ChangeEvent } from "react";
import Navbar from "~/components/Navbar";
import { Link, useNavigate } from "react-router";

export function meta({}: Route.MetaArgs) {
    return [
        { title: "HammerCV | Your AI Career Workspace" },
        {
            name: "description",
            content:
                "Analyze your resume, create professional resumes, improve your career profile and discover job opportunities with HammerCV.",
        },
    ];
}

const careerTools = [
    {
        id: "improve",
        number: "01",
        icon: "✦",
        title: "Improve Resume",
        description:
            "Rewrite resume content, strengthen your professional summary and tailor your experience to specific job descriptions.",
        access: "PRO FEATURE",
        href: "/improve-resume",
    },
    {
        id: "jobs",
        number: "02",
        icon: "⌕",
        title: "Find Jobs",
        description:
            "Discover job opportunities, explore companies and find roles that match your skills. Track your applications with Pro.",
        access: "FREE JOB SEARCH · PRO TRACKING",
        href: "/jobs",
    },
    {
        id: "make",
        number: "03",
        icon: "▤",
        title: "Make Resume",
        description:
            "Build a professional resume using free templates or use AI credits to generate resume content.",
        access: "FREE BUILDER · AI USES CREDITS",
        href: "/make-resume",
    },
    {
        id: "cover",
        number: "04",
        icon: "✉",
        title: "Write Cover Letter",
        description:
            "Create personalized cover letters using your resume details and the job description.",
        access: "PRO FEATURE",
        href: "/cover-letter",
    },
];

const jobRoles = [
    {
        title: "Frontend Developer",
        category: "DEVELOPMENT",
        icon: "⌘",
        href: "/resumes/frontend-developer",
        skills: "React · JavaScript · TypeScript",
        style: "Modern & Technical",
    },
    {
        title: "Backend Developer",
        category: "DEVELOPMENT",
        icon: "⌨",
        href: "/resumes/backend-developer",
        skills: "Node.js · Python · APIs",
        style: "Clean & Professional",
    },
    {
        title: "Full Stack Developer",
        category: "DEVELOPMENT",
        icon: "⟷",
        href: "/resumes/full-stack-developer",
        skills: "React · Node.js · Databases",
        style: "Complete Developer",
    },
    {
        title: "Java Developer",
        category: "DEVELOPMENT",
        icon: "☕",
        href: "/resumes/java-developer",
        skills: "Java · Spring Boot · SQL",
        style: "Technical & Structured",
    },
    {
        title: "Python Developer",
        category: "DEVELOPMENT",
        icon: "⌘",
        href: "/resumes/python-developer",
        skills: "Python · Django · APIs",
        style: "Modern & Minimal",
    },
    {
        title: "Data Analyst",
        category: "DATA & ANALYTICS",
        icon: "▥",
        href: "/resumes/data-analyst",
        skills: "SQL · Python · Excel",
        style: "Data-focused",
    },
    {
        title: "UI/UX Designer",
        category: "DESIGN",
        icon: "✎",
        href: "/resumes/ui-ux-designer",
        skills: "Figma · Wireframes · Prototypes",
        style: "Creative & Minimal",
    },
    {
        title: "DevOps Engineer",
        category: "CLOUD & INFRASTRUCTURE",
        icon: "⌁",
        href: "/resumes/devops-engineer",
        skills: "AWS · Docker · CI/CD",
        style: "Technical & Organized",
    },
];

const plans = [
    {
        name: "Free",
        subtitle: "Start building your career profile.",
        price: "₹0",
        billing: "Free forever",
        credits: "2 shared AI credits",
        description:
            "Use your credits for AI resume analysis, AI resume creation or AI improvement.",
        features: [
            "2 shared AI credits",
            "AI resume analysis & creation",
            "ATS score and key insights",
            "Basic resume feedback",
            "Free resume templates",
            "PDF download",
            "Browse job opportunities",
        ],
        locked: [
            "Saved analysis history",
            "Advanced AI rewriting",
            "AI cover letter generator",
            "Job application tracker",
        ],
    },
    {
        name: "Premium",
        subtitle: "Unlock more power to improve your resume.",
        price: "₹49",
        billing: "One-time payment · 30 days",
        credits: "23 Premium credits · 3 BONUS included",
        description:
            "Get 20 Premium credits plus 3 additional bonus credits to improve your resume with AI.",
        popular: true,
        features: [
            "20 Premium credits",
            "3 additional bonus credits",
            "AI-powered full resume improvement",
            "AI-powered selected section improvement",
            "Access your Premium credit dashboard",
            "30-day Premium validity",
            "One-time payment · No auto-renewal",
        ],
        locked: [],
    },
    {
        name: "Pro",
        subtitle: "Your complete AI career workspace.",
        price: "₹99",
        billing: "One-time payment · 30 days",
        credits: "50 additional AI credits",
        description:
            "Unlock advanced AI tools to manage your resume and job applications.",
        features: [
            "50 additional AI credits",
            "Everything in Premium",
            "AI resume creation and improvement",
            "Advanced content rewriting",
            "Job-specific resume tailoring",
            "AI cover letter generator",
            "Job application tracker",
            "Career workspace",
            "Manage saved career documents",
        ],
        locked: [],
    },
];

export default function Home() {
    const navigate = useNavigate();
    const [quickScanFile, setQuickScanFile] = useState<File | null>(null);
    const [quickScanError, setQuickScanError] = useState("");
    const [quickScanInputKey, setQuickScanInputKey] = useState(0);

    const handleQuickScanFileChange = (
        event: ChangeEvent<HTMLInputElement>
    ) => {
        const selectedFile = event.target.files?.[0] ?? null;

        if (!selectedFile) return;

        const isPdf =
            selectedFile.type === "application/pdf" ||
            selectedFile.name.toLowerCase().endsWith(".pdf");

        if (!isPdf) {
            setQuickScanFile(null);
            setQuickScanError("Please choose a PDF resume.");
            setQuickScanInputKey((key) => key + 1);
            return;
        }

        setQuickScanFile(selectedFile);
        setQuickScanError("");
    };

    const handleQuickScanContinue = () => {
        if (!quickScanFile) {
            setQuickScanError("Please upload your resume in PDF format first.");
            return;
        }

        navigate("/upload", { state: { file: quickScanFile } });
    };

    return (
        <main className="min-h-screen w-full overflow-hidden">
            {/* Navbar */}
            <div className="w-full px-4 pt-4 sm:px-6 lg:px-8">
                <Navbar />
            </div>

            {/* Hero: Resume Analysis */}
            <section
                id="analysis"
                className="w-full scroll-mt-28 px-4 pb-16 pt-12 sm:px-6 lg:px-10 lg:pb-24 lg:pt-20"
            >
                <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div className="max-w-3xl">
                        <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-pink-500">
                            HAMMERCV · RESUME INTELLIGENCE
                        </p>

                        <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                            Build a stronger{" "}
                            <span className="bg-linear-to-r from-violet-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent">
                                career profile.
                            </span>
                        </h1>

                        <p className="mt-5 max-w-2xl text-base leading-8 text-(--muted) sm:text-lg">
                            Analyze your resume, create a professional CV and
                            discover opportunities for your next career move.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3 text-sm">
                        <span className="rounded-full border border-(--border) bg-(--surface) px-4 py-2 text-(--muted)">
                            ✓ ATS insights
                        </span>
                        <span className="rounded-full border border-(--border) bg-(--surface) px-4 py-2 text-(--muted)">
                            ✓ AI assistance
                        </span>
                    </div>
                </div>

                <div className="grid items-stretch gap-6 lg:grid-cols-2">
                    {/* Free Scan */}
                    <article className="relative flex flex-col overflow-hidden rounded-3xl border border-emerald-500/30 bg-(--surface) p-6 shadow-sm sm:p-8 lg:p-9">
                        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />

                        <div className="relative flex flex-1 flex-col">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <span className="rounded-full bg-emerald-500/10 px-4 py-2 text-xs font-bold tracking-wider text-emerald-600">
                                    FREE · SIGN IN TO ANALYZE
                                </span>
                                <span className="text-sm font-semibold text-(--muted)">
                                    AI resume analysis
                                </span>
                            </div>

                            <h2 className="mt-7 text-2xl font-bold sm:text-3xl">
                                Quick Resume Scan
                            </h2>

                            <p className="mt-3 max-w-xl leading-7 text-(--muted)">
                                Understand your resume with an ATS score,
                                strengths, weaknesses and practical
                                improvement suggestions.
                            </p>

                            <div className="mt-8 flex flex-1 flex-col justify-center rounded-2xl border-2 border-dashed border-(--border) bg-(--surface-secondary) p-7 text-center transition duration-300 hover:-translate-y-1 hover:border-emerald-500/60 hover:shadow-lg hover:shadow-emerald-500/5 sm:p-10">
                                <input
                                    key={quickScanInputKey}
                                    id="quick-scan-resume"
                                    type="file"
                                    accept="application/pdf,.pdf"
                                    className="sr-only"
                                    onChange={handleQuickScanFileChange}
                                />

                                <label
                                    htmlFor="quick-scan-resume"
                                    className="group mx-auto flex w-full cursor-pointer flex-col items-center"
                                >
                                    <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-3xl text-emerald-600 transition duration-300 group-hover:scale-110 group-hover:bg-emerald-500/15">
                                        ↑
                                    </span>

                                    <span className="mt-5 text-lg font-bold">
                                        {quickScanFile ? "Resume selected" : "Upload your resume"}
                                    </span>

                                    <span className="mt-2 max-w-full truncate text-sm text-(--muted)">
                                        {quickScanFile
                                            ? quickScanFile.name
                                            : "PDF format · Start with your free AI credits"}
                                    </span>

                                    <span className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-4 py-2 text-sm font-semibold text-emerald-700 transition group-hover:bg-emerald-500/10">
                                        {quickScanFile ? "Choose another PDF" : "Browse PDF"}
                                    </span>
                                </label>

                                {quickScanError && (
                                    <p className="mt-4 text-sm font-medium text-red-500" role="alert">
                                        {quickScanError}
                                    </p>
                                )}
                            </div>

                            <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm font-bold">
                                        2 shared AI credits
                                    </p>
                                    <p className="mt-1 text-xs text-(--muted)">
                                        Analysis or AI resume creation
                                    </p>
                                    <p className="mt-1 text-xs text-emerald-600">
                                        Sign in only when you start analysis
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleQuickScanContinue}
                                    className="inline-flex items-center gap-3 rounded-xl bg-emerald-600 px-6 py-4 font-bold text-white shadow-lg shadow-emerald-600/15 transition hover:-translate-y-1 hover:bg-emerald-700"
                                >
                                    Analyze Resume <span>→</span>
                                </button>
                            </div>
                        </div>
                    </article>

                    {/* Premium Promotion */}
                    <article className="relative flex flex-col overflow-hidden rounded-3xl border border-fuchsia-500/40 bg-(--surface) p-6 shadow-lg shadow-fuchsia-500/5 sm:p-8 lg:p-9">
                        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-fuchsia-500/15 blur-3xl" />

                        <div className="relative flex flex-1 flex-col">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <span className="rounded-full bg-linear-to-r from-violet-600 to-pink-500 px-4 py-2 text-xs font-bold tracking-wider text-white">
                                    ✦ PREMIUM ACCESS
                                </span>

                                <span className="text-sm font-semibold text-(--muted)">
                                    Unlock more possibilities
                                </span>
                            </div>

                            <h2 className="mt-7 text-2xl font-bold sm:text-3xl">
                                Take Your Resume Further
                            </h2>

                            <p className="mt-3 max-w-xl leading-7 text-(--muted)">
                                Unlock AI-powered resume improvements, get
                                additional credits and make your next career
                                move with confidence.
                            </p>

                            <div className="mt-8 grid flex-1 gap-4 sm:grid-cols-2">
                                <Link
                                    to="/premium"
                                    aria-label="Open Premium Dashboard to view Premium credits"
                                    className="group block rounded-2xl border border-violet-500/20 bg-(--surface-secondary) p-6 text-center transition duration-300 hover:-translate-y-1 hover:border-violet-500/60 hover:shadow-lg hover:shadow-violet-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
                                >
                                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-violet-500/10 text-2xl text-violet-500">
                                        ✦
                                    </div>

                                    <h3 className="mt-4 font-bold">
                                        23 Premium credits
                                    </h3>

                                    <p className="mt-1 text-xs text-(--muted)">
                                        20 regular + 3 bonus credits
                                    </p>

                                    <span className="mt-3 inline-flex w-fit rounded-full bg-pink-500/10 px-3 py-1 text-xs font-bold text-pink-500">
                                        +3 BONUS CREDITS
                                    </span>
                                    <span className="mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-violet-500 opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100 group-focus-visible:opacity-100">
                                        View Premium Credits <span aria-hidden="true">→</span>
                                    </span>
                                </Link>

                                
                                <Link
                               to="/improve-resume"
                            aria-label="Open AI Resume Improvement page"
                                    className="group block rounded-2xl border border-fuchsia-500/20 bg-(--surface-secondary) p-6 text-center transition duration-300 hover:-translate-y-1 hover:border-fuchsia-500/60 hover:shadow-lg hover:shadow-fuchsia-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-500 focus-visible:ring-offset-2"
                                >
                                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-pink-500/10 text-2xl text-pink-500">
                                        ▤
                                    </div>

                                    <h3 className="mt-4 font-bold">
                                        AI Resume Improvement
                                    </h3>

                                    <p className="mt-1 text-xs text-(--muted)">
                                        Full resume and selected sections
                                    </p>
                                    <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-fuchsia-500 opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100 group-focus-visible:opacity-100">
                                        Improve Resume <span aria-hidden="true">→</span>
                                    </span>
                                </Link>
                            </div>

                            <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm font-bold">
                                        ₹49 one-time
                                    </p>
                                    <p className="mt-1 text-xs text-(--muted)">
                                        23 Premium credits · 30 days validity
                                    </p>
                                </div>

                                <Link
                                    to="/premium"
                                    className="inline-flex items-center gap-3 rounded-xl bg-linear-to-r from-violet-600 to-pink-500 px-6 py-4 font-bold text-white shadow-lg shadow-fuchsia-500/20 transition hover:-translate-y-1 hover:shadow-xl"
                                >
                                    Unlock Premium <span>→</span>
                                </Link>
                            </div>
                        </div>
                    </article>
                </div>
            </section>

            {/* Featured Resume Templates */}
            <section
                id="resume-roles"
                className="w-full scroll-mt-28 border-y border-(--border) bg-(--surface)/50 px-4 py-16 sm:px-6 lg:px-10 lg:py-24"
            >
                <div className="mb-10 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <p className="text-sm font-bold uppercase tracking-[0.2em] text-pink-500">
                            FEATURED RESUME TEMPLATES
                        </p>

                        <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
                            Find the right resume for your role.
                        </h2>

                        <p className="mt-4 max-w-2xl leading-7 text-(--muted)">
                            Explore role-specific resume structures, recommended
                            skills and professional guidance to help you build
                            a resume that fits your career goals.
                        </p>
                    </div>

                    <span className="w-fit rounded-full border border-(--border) bg-(--surface) px-4 py-2 text-xs font-semibold text-(--muted)">
                        Free to explore
                    </span>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {jobRoles.map((role) => (
                        <Link
                            key={role.title}
                            to={role.href}
                            className="group flex flex-col overflow-hidden rounded-2xl border border-(--border) bg-(--surface) transition duration-300 hover:-translate-y-1 hover:border-(--primary) hover:shadow-xl"
                        >
                            {/* Resume preview illustration */}
                            <div className="relative flex h-48 items-center justify-center overflow-hidden bg-(--surface-secondary) p-5">
                                <div className="w-32 rounded-md border border-(--border) bg-white p-3 shadow-lg transition duration-300 group-hover:scale-105">
                                    <div className="h-2 w-16 rounded-full bg-violet-600" />
                                    <div className="mt-2 h-1 w-20 rounded-full bg-gray-300" />
                                    <div className="mt-4 h-1 w-full rounded-full bg-gray-200" />
                                    <div className="mt-1 h-1 w-4/5 rounded-full bg-gray-200" />
                                    <div className="mt-3 h-1 w-10 rounded-full bg-pink-400" />
                                    <div className="mt-2 space-y-1">
                                        <div className="h-1 w-full rounded-full bg-gray-200" />
                                        <div className="h-1 w-5/6 rounded-full bg-gray-200" />
                                        <div className="h-1 w-4/5 rounded-full bg-gray-200" />
                                    </div>
                                    <div className="mt-3 h-1 w-12 rounded-full bg-violet-400" />
                                    <div className="mt-2 h-1 w-full rounded-full bg-gray-200" />
                                    <div className="mt-1 h-1 w-3/4 rounded-full bg-gray-200" />
                                </div>

                                <span className="absolute right-4 top-4 rounded-full border border-(--border) bg-(--surface) px-3 py-1 text-[9px] font-bold tracking-wider text-(--primary)">
                                    {role.category}
                                </span>
                            </div>

                            <div className="flex flex-1 flex-col p-5">
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="font-bold">
                                        {role.title}
                                    </h3>
                                    <span className="text-xl text-(--primary)">
                                        {role.icon}
                                    </span>
                                </div>

                                <p className="mt-2 text-xs leading-6 text-(--muted)">
                                    {role.skills}
                                </p>

                                <p className="mt-3 text-xs font-medium text-(--muted)">
                                    {role.style}
                                </p>

                                <div className="mt-5 flex items-center justify-between border-t border-(--border) pt-4">
                                    <span className="text-xs font-semibold text-(--primary)">
                                        Explore role guide
                                    </span>
                                    <span className="transition group-hover:translate-x-1">
                                        →
                                    </span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-(--border) bg-(--surface) p-6 sm:flex-row sm:items-center">
                    <div>
                        <h3 className="font-bold">
                            Want to build your own resume?
                        </h3>
                        <p className="mt-1 text-sm text-(--muted)">
                            Choose a free template, edit your details and download
                            your resume.
                        </p>
                    </div>

                    <Link
                        to="/make-resume"
                        className="primary-button inline-flex shrink-0 rounded-xl px-5 py-3 font-semibold text-white"
                    >
                        Build My Resume →
                    </Link>
                </div>
            </section>

            {/* Career Tools */}
            <section
                id="career-tools"
                className="w-full scroll-mt-28 px-4 py-16 sm:px-6 lg:px-10 lg:py-24"
            >
                <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-sm font-bold uppercase tracking-[0.2em] text-pink-500">
                            EXPLORE CAREER TOOLS
                        </p>

                        <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
                            Everything for your next career move.
                        </h2>
                    </div>

                    <p className="max-w-xl leading-7 text-(--muted)">
                        One workspace to improve your resume, discover
                        opportunities and prepare professional applications.
                    </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    {careerTools.map((tool) => (
                        <Link
                            key={tool.id}
                            to={tool.href}
                            id={tool.id}
                            className="group flex min-h-64 flex-col rounded-3xl border border-(--border) bg-(--surface) p-6 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-(--primary) hover:shadow-xl"
                        >
                            <div className="flex items-center justify-between">
                                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-(--primary-soft) text-3xl text-(--primary)">
                                    {tool.icon}
                                </span>

                                <span className="text-sm font-bold text-(--muted)">
                                    {tool.number}
                                </span>
                            </div>

                            <h3 className="mt-7 text-xl font-bold">
                                {tool.title}
                            </h3>

                            <p className="mt-3 flex-1 text-sm leading-7 text-(--muted)">
                                {tool.description}
                            </p>

                            <div className="mt-6 flex items-center justify-between border-t border-(--border) pt-5">
                                <span className="text-[10px] font-bold tracking-wider text-(--primary)">
                                    {tool.access}
                                </span>

                                <span className="text-lg transition group-hover:translate-x-1">
                                    →
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Premium and Pro Membership */}
            <section
                id="premium"
                className="w-full scroll-mt-28 px-4 py-16 sm:px-6 lg:px-10 lg:py-24"
            >
                <div className="mb-12 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <p className="text-sm font-bold uppercase tracking-[0.2em] text-pink-500">
                            HAMMERCV MEMBERSHIP
                        </p>

                        <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
                            Unlock more with Premium and Pro.
                        </h2>

                        <p className="mt-4 max-w-2xl leading-7 text-(--muted)">
                            Start free, unlock additional Premium credits or
                            explore your complete AI-powered career workspace.
                        </p>
                    </div>

                    <span className="w-fit rounded-full border border-(--border) bg-(--surface) px-4 py-2 text-xs text-(--muted)">
                        One-time payment · No auto-renewal
                    </span>
                </div>

                <div className="grid items-stretch gap-6 lg:grid-cols-3">
                    {plans.map((plan) => (
                        <article
                            key={plan.name}
                            className={`relative flex flex-col rounded-3xl border p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-8 ${
                                plan.popular
                                    ? "border-pink-400 bg-linear-to-b from-pink-500/10 to-(--surface) shadow-lg shadow-pink-500/10"
                                    : "border-(--border) bg-(--surface)"
                            }`}
                        >
                            {plan.popular && (
                                <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-linear-to-r from-violet-600 to-pink-500 px-4 py-1.5 text-xs font-bold text-white shadow-lg">
                                    MOST POPULAR
                                </span>
                            )}

                            <h3 className="text-xl font-bold">
                                {plan.name}
                            </h3>

                            <p className="mt-2 text-sm text-(--muted)">
                                {plan.subtitle}
                            </p>

                            <div className="my-7">
                                <span className="text-4xl font-bold tracking-tight">
                                    {plan.price}
                                </span>

                                <p className="mt-2 text-xs text-(--muted)">
                                    {plan.billing}
                                </p>
                            </div>

                            <div className="mb-4 rounded-xl bg-(--primary-soft) px-4 py-3">
                                <p className="text-sm font-bold text-(--primary)">
                                    {plan.credits}
                                </p>
                            </div>

                            {plan.name === "Premium" && (
                                <div className="mb-5 rounded-xl border border-pink-500/20 bg-pink-500/5 px-4 py-3">
                                    <p className="text-sm font-bold text-pink-500">
                                        🎁 3 BONUS CREDITS INCLUDED
                                    </p>
                                    <p className="mt-1 text-xs text-(--muted)">
                                        Get 23 credits for just ₹49.
                                    </p>
                                </div>
                            )}

                            <p className="mb-6 text-xs leading-6 text-(--muted)">
                                {plan.description}
                            </p>

                            <div className="flex-1">
                                <p className="mb-4 text-xs font-bold uppercase tracking-wider text-(--muted)">
                                    Included features
                                </p>

                                <ul className="space-y-3">
                                    {plan.features.map((feature) => (
                                        <li
                                            key={feature}
                                            className="flex items-start gap-3 text-sm"
                                        >
                                            <span className="font-bold text-emerald-500">
                                                ✓
                                            </span>
                                            <span>{feature}</span>
                                        </li>
                                    ))}
                                </ul>

                                {plan.locked.length > 0 && (
                                    <div className="mt-7 border-t border-(--border) pt-5">
                                        <p className="mb-4 text-xs font-bold uppercase tracking-wider text-(--muted)">
                                            Unlock with a paid plan
                                        </p>

                                        <ul className="space-y-3">
                                            {plan.locked.map((feature) => (
                                                <li
                                                    key={feature}
                                                    className="flex items-start gap-3 text-sm text-(--muted)"
                                                >
                                                    <span className="text-pink-500">
                                                        🔒
                                                    </span>
                                                    <span>{feature}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>

                            {plan.name === "Free" ? (
                                <Link
                                    to="/upload?plan=free"
                                    className="primary-button mt-8 block rounded-xl px-5 py-3 text-center font-semibold text-white"
                                >
                                    Start Free
                                </Link>
                            ) : plan.name === "Premium" ? (
                                <Link
                                    to="/premium"
                                    className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-pink-500 px-5 py-3 font-bold text-white shadow-lg shadow-fuchsia-500/20 transition hover:-translate-y-1 hover:shadow-xl"
                                >
                                    <span>✦</span>
                                    Unlock Premium
                                    <span>→</span>
                                </Link>
                            ) : (
                                <button
                                    type="button"
                                    disabled
                                    className="mt-8 w-full cursor-not-allowed rounded-xl border border-(--border) bg-(--surface-secondary) px-5 py-3 font-semibold text-(--muted) opacity-80"
                                    title="The Pro plan is not available yet"
                                >
                                    Pro — Coming Soon
                                </button>
                            )}
                        </article>
                    ))}
                </div>

                <p className="mt-8 text-center text-xs leading-6 text-(--muted)">
                    Premium credits are valid for 30 days from activation.
                    No automatic renewal.
                </p>
            </section>
        </main>
    );
}
