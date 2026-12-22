
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Route } from "./+types/make-resume";
import { useSearchParams } from "react-router";
import Navbar from "~/components/Navbar";
import { supabase } from "~/lib/supabase";
import { getResumeTemplate } from "~/lib/resume-templates";
import type {
  ResumeEducation,
  ResumeExperience,
  ResumeProject,
} from "~/lib/resume-templates";

type ResumeData = {
  name: string;
  role: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  summary: string;
  skills: string;
  education: ResumeEducation[];
  experience: ResumeExperience[];
  projects: ResumeProject[];
  certifications: string[];
};

type TemplateId = "classic" | "modern" | "minimal";

type ScalarField =
  | "name"
  | "role"
  | "email"
  | "phone"
  | "location"
  | "linkedin"
  | "github"
  | "summary"
  | "skills";

type ResumeSection = "education" | "experience" | "projects";


export function meta({}: Route.MetaArgs) {
  return [
    {
      title: "Free Online Resume Builder | Create a Professional CV | HammerCV",
    },
    {
      name: "description",
      content:
        "Create a professional, ATS-friendly resume with HammerCV's free online resume builder. Customize resume sections, choose professional templates, preview your CV live, and download it as a PDF.",
    },
    {
      property: "og:type",
      content: "website",
    },
    {
      property: "og:title",
      content: "Free Online Resume Builder | HammerCV",
    },
    {
      property: "og:description",
      content:
        "Build a professional resume with customizable sections, modern templates, live preview, and PDF download.",
    },
    {
      property: "og:url",
      content: "https://hammercv.vercel.app/make-resume",
    },
    {
      name: "twitter:card",
      content: "summary",
    },
    {
      name: "twitter:title",
      content: "Free Online Resume Builder | HammerCV",
    },
    {
      name: "twitter:description",
      content:
        "Create and customize your professional resume with HammerCV's online resume builder.",
    },
  ];
}


const initialData: ResumeData = {
  name: "Your Name",
  role: "Frontend Developer",
  email: "your.email@example.com",
  phone: "+91 98765 43210",
  location: "New Delhi, India",
  linkedin: "linkedin.com/in/yourprofile",
  github: "github.com/yourusername",
  summary:
    "Motivated professional with a passion for building high-quality solutions and delivering measurable results.",
  skills: "Communication, Problem Solving, Teamwork, Project Management",
  education: [
    {
      degree: "Bachelor's Degree",
      institution: "Your University",
      year: "2022 - 2026",
      details: "Relevant coursework and achievements",
    },
  ],
  experience: [
    {
      role: "Professional Intern",
      company: "Company Name",
      duration: "2025 - Present",
      details:
        "Contributed to projects, collaborated with team members, and supported day-to-day business objectives.",
    },
  ],
  projects: [
    {
      name: "Portfolio Project",
      technologies: "Your technologies",
      details:
        "Describe a project you completed, the tools you used, and the results you achieved.",
    },
  ],
  certifications: [],
};

const templates = [
  {
    id: "classic",
    name: "Classic",
    description: "Traditional and professional",
    icon: "📄",
  },
  {
    id: "modern",
    name: "Modern",
    description: "Clean with a strong header",
    icon: "✨",
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Simple and elegant",
    icon: "🖋️",
  },
] as const;

function cloneResumeData(data: ResumeData): ResumeData {
  return {
    ...data,
    education: data.education.map((item) => ({ ...item })),
    experience: data.experience.map((item) => ({ ...item })),
    projects: data.projects.map((item) => ({ ...item })),
    certifications: [...data.certifications],
  };
}

function resolveTemplate(value: string | null | undefined): TemplateId | null {
  if (value === "classic" || value === "modern" || value === "minimal") {
    return value;
  }

  if (value === "compact") {
    return "minimal";
  }

  return null;
}

const cardClass =
  "rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-[0_12px_40px_rgba(40,50,100,0.05)] backdrop-blur-xl transition-colors dark:border-white/10 dark:bg-[#11182b]/90 sm:p-7";

const inputClass =
  "w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-violet-300 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10 dark:border-white/10 dark:bg-[#0b1222] dark:text-slate-100 dark:placeholder:text-slate-500 dark:hover:border-violet-500/50 dark:focus:border-violet-400 dark:focus:bg-[#101a30]";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200";

const sectionHeadingClass =
  "text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl";

const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-600/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-violet-600/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0";

const secondaryButtonClass =
  "inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-violet-300 hover:bg-violet-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-violet-400/50 dark:hover:bg-violet-500/10";

const sectionAnimation = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.08 },
  transition: { duration: 0.45 },
};

export default function MakeResume() {
  const [searchParams] = useSearchParams();

  const roleSlug = searchParams.get("role");
  const requestedTemplate = searchParams.get("template");

  const selectedResumeTemplate = getResumeTemplate(roleSlug);

  const [data, setData] = useState<ResumeData>(() =>
    selectedResumeTemplate
      ? cloneResumeData(selectedResumeTemplate.data)
      : cloneResumeData(initialData),
  );

  const [template, setTemplate] = useState<TemplateId>(() => {
    return (
      resolveTemplate(requestedTemplate) ??
      selectedResumeTemplate?.template ??
      "classic"
    );
  });

  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadUsed, setDownloadUsed] = useState(false);
  const [hasNoCredits, setHasNoCredits] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState("");

  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const downloadLock = useRef(false);
  useEffect(() => {
  const handleScroll = () => {
    setShowBackToTop(window.scrollY > 400);
  };

  window.addEventListener("scroll", handleScroll, { passive: true });

  handleScroll();

  return () => {
    window.removeEventListener("scroll", handleScroll);
  };
}, []);

  useEffect(() => {
    const resumeTemplate = getResumeTemplate(roleSlug);

    if (resumeTemplate) {
      setData(cloneResumeData(resumeTemplate.data));
    } else if (!roleSlug) {
      setData(cloneResumeData(initialData));
    }

    setTemplate(
      resolveTemplate(requestedTemplate) ??
        resumeTemplate?.template ??
        "classic",
    );

    setDownloadUsed(false);
    setHasNoCredits(false);
    setDownloadMessage("");
    setShowUpgradeModal(false);
    downloadLock.current = false;
  }, [roleSlug, requestedTemplate]);

  const updateField = (field: ScalarField, value: string) => {
    setData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updateItem = (
    section: ResumeSection,
    index: number,
    field: string,
    value: string,
  ) => {
    setData((previous) => ({
      ...previous,
      [section]: previous[section].map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const addItem = (section: ResumeSection) => {
    setData((previous) => ({
      ...previous,
      [section]: [
        ...previous[section],
        section === "education"
          ? {
              degree: "",
              institution: "",
              year: "",
              details: "",
            }
          : section === "experience"
            ? {
                role: "",
                company: "",
                duration: "",
                details: "",
              }
            : {
                name: "",
                technologies: "",
                details: "",
              },
      ],
    }));
  };

  const removeItem = (section: ResumeSection, index: number) => {
    setData((previous) => ({
      ...previous,
      [section]: previous[section].filter(
        (_, itemIndex) => itemIndex !== index,
      ),
    }));
  };

  const updateCertification = (index: number, value: string) => {
    setData((previous) => ({
      ...previous,
      certifications: previous.certifications.map((item, itemIndex) =>
        itemIndex === index ? value : item,
      ),
    }));
  };

  const addCertification = () => {
    setData((previous) => ({
      ...previous,
      certifications: [...previous.certifications, ""],
    }));
  };

  const removeCertification = (index: number) => {
    setData((previous) => ({
      ...previous,
      certifications: previous.certifications.filter(
        (_, itemIndex) => itemIndex !== index,
      ),
    }));
  };

  // Existing authentication, credit check and PDF printing logic.
  const handleDownload = async () => {
    if (downloadLock.current || downloadUsed) return;

    if (hasNoCredits) {
      setShowUpgradeModal(true);
      return;
    }

    downloadLock.current = true;
    setIsDownloading(true);
    setDownloadMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        downloadLock.current = false;
        setIsDownloading(false);

        window.location.href = "/auth?next=/make-resume";
        return;
      }

      const { data: creditResult, error: creditError } =
        await supabase.rpc("consume_user_credit", {
          p_credit_type: "resume_creation",
        });

      if (creditError) {
        console.error("Resume credit error:", creditError);

        throw new Error(
          "Unable to verify your resume creation credits. Please try again.",
        );
      }

      if (!creditResult?.success) {
        setHasNoCredits(true);
        setShowUpgradeModal(true);
        setDownloadMessage(
          "You have used your free resume creation credit.",
        );
        return;
      }

      setDownloadUsed(true);

      setDownloadMessage(
        "Your free resume creation credit has been used. Your PDF is ready to download.",
      );

      window.print();
    } catch (error) {
      console.error("Resume download error:", error);

      setDownloadMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );

      downloadLock.current = false;
    } finally {
      setIsDownloading(false);
    }
  };

  const selectedRoleTitle = selectedResumeTemplate?.title ?? data.role;

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#f8f9ff] text-slate-900 dark:bg-[#080b18] dark:text-white">
      <Navbar />

      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-130 overflow-hidden">
        <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-violet-400/15 blur-[100px] dark:bg-violet-600/15" />
        <div className="absolute right-0 top-0 h-96 w-96 rounded-full bg-blue-400/15 blur-[110px] dark:bg-blue-600/10" />
        <div className="absolute left-1/2 top-52 h-72 w-72 -translate-x-1/2 rounded-full bg-pink-300/10 blur-[100px] dark:bg-pink-600/10" />
      </div>

      <div className="relative z-10 w-full px-4 pb-16 pt-7 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
        {/* Page heading */}
        <motion.section
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="mb-8"
        >
          <div className="flex flex-col justify-between gap-6 xl:flex-row xl:items-center">
            <div className="min-w-0">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-violet-700 shadow-sm dark:border-violet-400/20 dark:bg-violet-500/10 dark:text-violet-300">
                <span className="h-2 w-2 rounded-full bg-violet-500" />
                HammerCV Resume Studio
              </div>

              <h1 className="max-w-4xl text-3xl font-black tracking-tight text-slate-950 sm:text-4xl lg:text-5xl dark:text-white">
                Build a resume that{" "}
                <span className="bg-linear-to-r from-violet-600 via-indigo-600 to-blue-600 bg-clip-text text-transparent">
                  gets noticed.
                </span>
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-400">
                Create your professional resume, customize every section, and
                see your changes instantly in the live preview.
              </p>

              <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <span className="rounded-full border border-slate-200 bg-white/70 px-3 py-2 dark:border-white/10 dark:bg-white/5">
                  ✓ Live editing
                </span>
                <span className="rounded-full border border-slate-200 bg-white/70 px-3 py-2 dark:border-white/10 dark:bg-white/5">
                  ✓ Professional templates
                </span>
                <span className="rounded-full border border-slate-200 bg-white/70 px-3 py-2 dark:border-white/10 dark:bg-white/5">
                  ✓ PDF ready
                </span>
              </div>
            </div>

            <motion.div
              whileHover={{ y: -4 }}
              className="flex w-full flex-col gap-3 rounded-3xl border border-violet-200/70 bg-white/80 p-4 shadow-xl shadow-violet-500/5 backdrop-blur-xl dark:border-white/10 dark:bg-[#11182b]/80 sm:w-auto sm:min-w-62.5 sm:p-5"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-violet-600 to-blue-600 text-xl text-white shadow-lg shadow-violet-500/20">
                  ↓
                </div>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    Ready to export?
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Download your resume as PDF
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownload}
                disabled={isDownloading || downloadUsed}
                className={`${primaryButtonClass} w-full`}
              >
                {isDownloading
                  ? "Processing..."
                  : downloadUsed
                    ? "✓ Download Used"
                    : hasNoCredits
                      ? "Unlock Premium"
                      : "Download PDF"}
                {!isDownloading && !downloadUsed && <span>→</span>}
              </button>
            </motion.div>
          </div>
        </motion.section>

        {/* Sample resume notice */}
        <AnimatePresence>
          {selectedResumeTemplate && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -8 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 overflow-hidden"
            >
              <div className="flex gap-4 rounded-2xl border border-violet-200 bg-linear-to-r from-violet-50 to-blue-50 p-4 sm:p-5 dark:border-violet-400/20 dark:from-violet-500/10 dark:to-blue-500/10">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-600/10 text-xl">
                  ✨
                </div>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    {selectedRoleTitle} sample resume loaded
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
                    This is a fictional sample resume to help you get started.
                    Replace the sample name, contact details, companies,
                    experience, and other information with your own details
                    before downloading.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Download status */}
        <AnimatePresence>
          {downloadMessage && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="status"
              className="mb-6 rounded-2xl border border-violet-200 bg-violet-50 p-4 text-sm font-medium text-violet-800 dark:border-violet-400/20 dark:bg-violet-500/10 dark:text-violet-200"
            >
              {downloadMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Template selector */}
        <motion.section {...sectionAnimation} className={`${cardClass} mb-7`}>
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="mb-1 flex items-center gap-2">
                <span className="text-lg">🎨</span>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Choose your resume design
                </h2>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Switching designs does not use a resume credit.
              </p>
            </div>

            {selectedResumeTemplate && (
              <span className="w-fit rounded-full bg-violet-100 px-4 py-2 text-xs font-bold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                {selectedRoleTitle}
              </span>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {templates.map((item) => (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setTemplate(item.id)}
                aria-pressed={template === item.id}
                className={`group flex items-center gap-4 rounded-2xl border p-4 text-left transition duration-300 ${
                  template === item.id
                    ? "border-violet-500 bg-violet-50 shadow-lg shadow-violet-500/10 ring-2 ring-violet-500/10 dark:border-violet-400 dark:bg-violet-500/10"
                    : "border-slate-200 bg-slate-50/70 hover:border-violet-300 hover:bg-violet-50/50 dark:border-white/10 dark:bg-white/3 dark:hover:border-violet-400/40"
                }`}
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl transition ${
                    template === item.id
                      ? "bg-linear-to-br from-violet-600 to-blue-600 text-white shadow-md"
                      : "bg-white text-slate-600 shadow-sm dark:bg-white/10 dark:text-slate-300"
                  }`}
                >
                  {item.icon}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-bold text-slate-900 dark:text-white">
                    {item.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>

                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs ${
                    template === item.id
                      ? "border-violet-600 bg-violet-600 text-white dark:border-violet-400 dark:bg-violet-400"
                      : "border-slate-300 text-transparent dark:border-slate-600"
                  }`}
                >
                  ✓
                </span>
              </motion.button>
            ))}
          </div>
        </motion.section>

        {/* Editor and live preview */}
        <div className="grid w-full min-w-0 items-start gap-7 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] 2xl:gap-9">
          {/* Resume editor */}
          <div className="min-w-0 space-y-6">
            <div className="mb-2 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-violet-600 to-blue-600 text-lg text-white shadow-lg shadow-violet-500/20">
                ✎
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Resume details
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Complete each section to build your resume.
                </p>
              </div>
            </div>

            {/* Personal Information */}
            <motion.section {...sectionAnimation} className={cardClass}>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-xl dark:bg-violet-500/15">
                  👤
                </div>
                <div>
                  <h2 className={sectionHeadingClass}>
                    Personal Information
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Tell employers who you are.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {(
                  [
                    ["name", "Full name"],
                    ["role", "Professional title"],
                    ["email", "Email address"],
                    ["phone", "Phone number"],
                    ["location", "Location"],
                    ["linkedin", "LinkedIn URL"],
                    ["github", "GitHub URL"],
                  ] as [ScalarField, string][]
                ).map(([field, label]) => (
                  <label key={field} className={labelClass}>
                    {label}
                    <input
                      className={inputClass}
                      value={data[field]}
                      onChange={(event) =>
                        updateField(field, event.target.value)
                      }
                    />
                  </label>
                ))}
              </div>

              <label className={`${labelClass} mt-5`}>
                Professional summary
                <textarea
                  rows={4}
                  className={inputClass}
                  value={data.summary}
                  onChange={(event) =>
                    updateField("summary", event.target.value)
                  }
                />
              </label>

              <label className={`${labelClass} mt-5`}>
                Skills
                <span className="ml-2 text-xs font-normal text-slate-400">
                  (separate with commas)
                </span>
                <textarea
                  rows={3}
                  className={inputClass}
                  value={data.skills}
                  onChange={(event) =>
                    updateField("skills", event.target.value)
                  }
                />
              </label>
            </motion.section>

            {/* Education */}
            <motion.section {...sectionAnimation} className={cardClass}>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-100 text-xl dark:bg-blue-500/15">
                  🎓
                </div>
                <div>
                  <h2 className={sectionHeadingClass}>Education</h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Add your academic qualifications.
                  </p>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {data.education.map((item, index) => (
                  <motion.div
                    key={index}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    className="mb-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/3 sm:p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                        Education {index + 1}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem("education", index)}
                        className="rounded-lg px-3 py-1.5 text-xs font-bold text-red-500 transition hover:bg-red-50 dark:hover:bg-red-500/10"
                      >
                        Remove
                      </button>
                    </div>

                    <input
                      className={inputClass}
                      placeholder="Degree"
                      value={item.degree}
                      onChange={(event) =>
                        updateItem("education", index, "degree", event.target.value)
                      }
                    />
                    <input
                      className={inputClass}
                      placeholder="Institution"
                      value={item.institution}
                      onChange={(event) =>
                        updateItem(
                          "education",
                          index,
                          "institution",
                          event.target.value,
                        )
                      }
                    />
                    <input
                      className={inputClass}
                      placeholder="Year"
                      value={item.year}
                      onChange={(event) =>
                        updateItem("education", index, "year", event.target.value)
                      }
                    />
                    <textarea
                      className={inputClass}
                      rows={2}
                      placeholder="Details"
                      value={item.details}
                      onChange={(event) =>
                        updateItem(
                          "education",
                          index,
                          "details",
                          event.target.value,
                        )
                      }
                    />
                  </motion.div>
                ))}
              </AnimatePresence>

              <button
                type="button"
                onClick={() => addItem("education")}
                className={secondaryButtonClass}
              >
                + Add education
              </button>
            </motion.section>

            {/* Work Experience */}
            <motion.section {...sectionAnimation} className={cardClass}>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-xl dark:bg-emerald-500/15">
                  💼
                </div>
                <div>
                  <h2 className={sectionHeadingClass}>Work Experience</h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Highlight your professional experience.
                  </p>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {data.experience.map((item, index) => (
                  <motion.div
                    key={index}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    className="mb-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/3 sm:p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                        Experience {index + 1}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem("experience", index)}
                        className="rounded-lg px-3 py-1.5 text-xs font-bold text-red-500 transition hover:bg-red-50 dark:hover:bg-red-500/10"
                      >
                        Remove
                      </button>
                    </div>

                    <input
                      className={inputClass}
                      placeholder="Job title"
                      value={item.role}
                      onChange={(event) =>
                        updateItem("experience", index, "role", event.target.value)
                      }
                    />
                    <input
                      className={inputClass}
                      placeholder="Company"
                      value={item.company}
                      onChange={(event) =>
                        updateItem(
                          "experience",
                          index,
                          "company",
                          event.target.value,
                        )
                      }
                    />
                    <input
                      className={inputClass}
                      placeholder="Duration"
                      value={item.duration}
                      onChange={(event) =>
                        updateItem(
                          "experience",
                          index,
                          "duration",
                          event.target.value,
                        )
                      }
                    />
                    <textarea
                      className={inputClass}
                      rows={4}
                      placeholder="Describe your responsibilities and achievements"
                      value={item.details}
                      onChange={(event) =>
                        updateItem(
                          "experience",
                          index,
                          "details",
                          event.target.value,
                        )
                      }
                    />
                  </motion.div>
                ))}
              </AnimatePresence>

              <button
                type="button"
                onClick={() => addItem("experience")}
                className={secondaryButtonClass}
              >
                + Add experience
              </button>
            </motion.section>

            {/* Projects */}
            <motion.section {...sectionAnimation} className={cardClass}>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-pink-100 text-xl dark:bg-pink-500/15">
                  🚀
                </div>
                <div>
                  <h2 className={sectionHeadingClass}>Projects</h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Showcase the work you have created.
                  </p>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {data.projects.map((item, index) => (
                  <motion.div
                    key={index}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    className="mb-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/3 sm:p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                        Project {index + 1}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem("projects", index)}
                        className="rounded-lg px-3 py-1.5 text-xs font-bold text-red-500 transition hover:bg-red-50 dark:hover:bg-red-500/10"
                      >
                        Remove
                      </button>
                    </div>

                    <input
                      className={inputClass}
                      placeholder="Project name"
                      value={item.name}
                      onChange={(event) =>
                        updateItem("projects", index, "name", event.target.value)
                      }
                    />
                    <input
                      className={inputClass}
                      placeholder="Technologies used"
                      value={item.technologies}
                      onChange={(event) =>
                        updateItem(
                          "projects",
                          index,
                          "technologies",
                          event.target.value,
                        )
                      }
                    />
                    <textarea
                      className={inputClass}
                      rows={3}
                      placeholder="Project description"
                      value={item.details}
                      onChange={(event) =>
                        updateItem("projects", index, "details", event.target.value)
                      }
                    />
                  </motion.div>
                ))}
              </AnimatePresence>

              <button
                type="button"
                onClick={() => addItem("projects")}
                className={secondaryButtonClass}
              >
                + Add project
              </button>
            </motion.section>

            {/* Certifications */}
            <motion.section {...sectionAnimation} className={cardClass}>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-xl dark:bg-amber-500/15">
                  🏅
                </div>
                <div>
                  <h2 className={sectionHeadingClass}>Certifications</h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Add courses and professional qualifications.
                  </p>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {data.certifications.map((item, index) => (
                  <motion.div
                    key={index}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    className="mb-3 flex min-w-0 items-center gap-2"
                  >
                    <input
                      className={inputClass}
                      placeholder="Certification name"
                      value={item}
                      onChange={(event) =>
                        updateCertification(index, event.target.value)
                      }
                    />
                    <button
                      type="button"
                      onClick={() => removeCertification(index)}
                      aria-label={`Remove certification ${index + 1}`}
                      className="shrink-0 rounded-xl border border-red-200 px-3.5 py-3 text-sm font-bold text-red-500 transition hover:bg-red-50 dark:border-red-400/20 dark:hover:bg-red-500/10"
                    >
                      ✕
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>

              <button
                type="button"
                onClick={addCertification}
                className={secondaryButtonClass}
              >
                + Add certification
              </button>
            </motion.section>
          </div>

          {/* Live Resume Preview */}
          <div className="min-w-0 xl:sticky xl:top-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-violet-600 to-blue-600 text-lg text-white shadow-lg shadow-violet-500/20">
                  👁
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    Live Preview
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Your resume updates as you type.
                  </p>
                </div>
              </div>

              <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                A4 document
              </span>
            </div>

            <motion.div
              layout
              className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-200/70 p-2 shadow-2xl shadow-slate-900/10 dark:border-white/10 dark:bg-[#151c2e] sm:p-4"
            >
              <article
                id="resume-preview"
                className={`resume-paper mx-auto min-h-[297mm] w-full max-w-[198.5mm] bg-white p-6 text-gray-800 shadow-xl sm:p-10 lg:p-12 ${
                  template === "modern"
                    ? "border-t-8 border-violet-600"
                    : template === "minimal"
                      ? "font-serif"
                      : ""
                }`}
              >
                <header
                  className={`border-b border-gray-300 pb-5 ${
                    template === "modern" ? "text-center" : ""
                  }`}
                >
                  <h1
                    className={`wrap-break-words text-3xl font-bold tracking-tight sm:text-4xl ${
                      template === "modern"
                        ? "text-violet-700"
                        : "text-gray-900"
                    }`}
                  >
                    {data.name || "Your Name"}
                  </h1>

                  <p className="mt-1 text-lg font-medium text-gray-600">
                    {data.role}
                  </p>

                  <div
                    className={`mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-600 ${
                      template === "modern" ? "justify-center" : ""
                    }`}
                  >
                    {[
                      data.email,
                      data.phone,
                      data.location,
                      data.linkedin,
                      data.github,
                    ]
                      .filter(Boolean)
                      .map((value, index) => (
                        <span key={index} className="break-all">
                          {value}
                        </span>
                      ))}
                  </div>
                </header>

                <div className="mt-5 space-y-5 text-sm leading-relaxed">
                  {data.summary.trim() && (
                    <section>
                      <h2
                        className={`mb-2 border-b border-gray-300 pb-1 text-sm font-bold uppercase tracking-widest ${
                          template === "modern"
                            ? "text-violet-700"
                            : "text-gray-900"
                        }`}
                      >
                        Professional Summary
                      </h2>
                      <p className="whitespace-pre-line text-gray-700">
                        {data.summary}
                      </p>
                    </section>
                  )}

                  {data.skills.trim() && (
                    <section>
                      <h2
                        className={`mb-2 border-b border-gray-300 pb-1 text-sm font-bold uppercase tracking-widest ${
                          template === "modern"
                            ? "text-violet-700"
                            : "text-gray-900"
                        }`}
                      >
                        Skills
                      </h2>
                      <p className="text-gray-700">{data.skills}</p>
                    </section>
                  )}

                  {data.experience.length > 0 && (
                    <section>
                      <h2
                        className={`mb-3 border-b border-gray-300 pb-1 text-sm font-bold uppercase tracking-widest ${
                          template === "modern"
                            ? "text-violet-700"
                            : "text-gray-900"
                        }`}
                      >
                        Work Experience
                      </h2>

                      {data.experience.map((item, index) => (
                        <div key={index} className="mb-4">
                          <div className="flex flex-wrap justify-between gap-1">
                            <h3 className="font-bold text-gray-900">
                              {item.role}
                            </h3>
                            <span className="text-xs text-gray-500">
                              {item.duration}
                            </span>
                          </div>
                          <p className="font-medium text-gray-600">
                            {item.company}
                          </p>
                          <p className="mt-1 whitespace-pre-line text-gray-700">
                            {item.details}
                          </p>
                        </div>
                      ))}
                    </section>
                  )}

                  {data.projects.length > 0 && (
                    <section>
                      <h2
                        className={`mb-3 border-b border-gray-300 pb-1 text-sm font-bold uppercase tracking-widest ${
                          template === "modern"
                            ? "text-violet-700"
                            : "text-gray-900"
                        }`}
                      >
                        Projects
                      </h2>

                      {data.projects.map((item, index) => (
                        <div key={index} className="mb-4">
                          <h3 className="font-bold text-gray-900">
                            {item.name}
                          </h3>
                          {item.technologies && (
                            <p className="text-xs font-medium text-violet-700">
                              {item.technologies}
                            </p>
                          )}
                          <p className="mt-1 whitespace-pre-line text-gray-700">
                            {item.details}
                          </p>
                        </div>
                      ))}
                    </section>
                  )}

                  {data.education.length > 0 && (
                    <section>
                      <h2
                        className={`mb-3 border-b border-gray-300 pb-1 text-sm font-bold uppercase tracking-widest ${
                          template === "modern"
                            ? "text-violet-700"
                            : "text-gray-900"
                        }`}
                      >
                        Education
                      </h2>

                      {data.education.map((item, index) => (
                        <div key={index} className="mb-3">
                          <div className="flex flex-wrap justify-between gap-1">
                            <h3 className="font-bold text-gray-900">
                              {item.degree}
                            </h3>
                            <span className="text-xs text-gray-500">
                              {item.year}
                            </span>
                          </div>
                          <p className="text-gray-600">{item.institution}</p>
                          {item.details && (
                            <p className="text-gray-700">{item.details}</p>
                          )}
                        </div>
                      ))}
                    </section>
                  )}

                  {data.certifications.some((item) => item.trim()) && (
                    <section>
                      <h2
                        className={`mb-2 border-b border-gray-300 pb-1 text-sm font-bold uppercase tracking-widest ${
                          template === "modern"
                            ? "text-violet-700"
                            : "text-gray-900"
                        }`}
                      >
                        Certifications
                      </h2>
                      <ul className="list-disc space-y-1 pl-5 text-gray-700">
                        {data.certifications
                          .filter((item) => item.trim())
                          .map((item, index) => (
                            <li key={index}>{item}</li>
                          ))}
                      </ul>
                    </section>
                  )}
                </div>
              </article>
            </motion.div>

            <button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading || downloadUsed}
              className={`${primaryButtonClass} mt-5 w-full`}
            >
              {isDownloading
                ? "Processing..."
                : downloadUsed
                  ? "✓ Download Used"
                  : hasNoCredits
                    ? "Unlock Premium"
                    : "↓ Download Resume as PDF"}
            </button>

            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white/70 p-4 dark:border-white/10 dark:bg-white/3">
              <span className="text-lg">🔒</span>
              <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                Your resume preview is free. A credit is checked only when you
                download your resume. Your editor remains available while you
                make changes.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Premium Upgrade Modal */}
      <AnimatePresence>
        {showUpgradeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-100 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md"
            onClick={() => setShowUpgradeModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 25, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.97 }}
              transition={{ duration: 0.25 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="premium-title"
              className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#11182b] sm:p-8"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br from-amber-300 to-orange-500 text-3xl shadow-lg shadow-orange-500/20">
                👑
              </div>

              <div className="text-center">
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-violet-600 dark:text-violet-300">
                  HammerCV Premium
                </p>

                <h2
                  id="premium-title"
                  className="text-2xl font-black text-slate-900 dark:text-white"
                >
                  Your free download is used
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  You've used your free resume creation credit. Unlock Premium
                  to access more resume downloads and continue building your
                  career.
                </p>

                <div className="my-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left dark:border-white/10 dark:bg-white/4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                      Free resume download
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      1 / 1 used
                    </span>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                    <div className="h-full w-full rounded-full bg-linear-to-r from-violet-600 to-blue-600" />
                  </div>

                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    Your resume editor and live preview are still available.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowUpgradeModal(false);
                    setShowComingSoon(true);
                  }}
                  className={`${primaryButtonClass} w-full`}
                >
                  Unlock Premium →
                </button>

                <button
                  type="button"
                  onClick={() => setShowUpgradeModal(false)}
                  className="mt-3 w-full rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900 dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
                >
                  Maybe Later
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Back to Top Button */}
<AnimatePresence>
  {showBackToTop && (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 20, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.8 }}
      whileHover={{ y: -4, scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        })
      }
      aria-label="Back to top"
      title="Back to top"
      className="fixed bottom-6 right-6 z-50 flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-violet-600 to-blue-600 text-2xl font-bold text-white shadow-xl shadow-violet-600/30 ring-1 ring-white/20 transition hover:shadow-2xl hover:shadow-violet-600/40 sm:bottom-8 sm:right-8"
    >
      ↑
    </motion.button>
  )}
</AnimatePresence>

      {/* Coming Soon Modal */}
      <AnimatePresence>
        {showComingSoon && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-110 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md"
            onClick={() => setShowComingSoon(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 25, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.97 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="coming-soon-title"
              className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-2xl dark:border-white/10 dark:bg-[#11182b]"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br from-violet-600 to-blue-600 text-3xl text-white shadow-lg shadow-violet-500/20">
                🚀
              </div>

              <h2
                id="coming-soon-title"
                className="text-2xl font-black text-slate-900 dark:text-white"
              >
                Premium is coming soon!
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                We're working on HammerCV Premium. You'll be able to unlock
                additional features and resume downloads soon.
              </p>

              <button
                type="button"
                onClick={() => setShowComingSoon(false)}
                className={`${primaryButtonClass} mt-6 w-full`}
              >
                Got it
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 0;
          }

          body {
            background: white !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          body * {
            visibility: hidden !important;
          }

          #resume-preview,
          #resume-preview * {
            visibility: visible !important;
          }

          #resume-preview {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 210mm !important;
            max-width: none !important;
            min-height: 297mm !important;
            margin: 0 !important;
            padding: 15mm !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            border-top-width: 0 !important;
          }
        }
      `}</style>
    </main>
  );
}
