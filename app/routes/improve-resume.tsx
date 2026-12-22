
import type { Route } from "./+types/improve-resume";

export function meta({}: Route.MetaArgs) {
  return [
    {
      title: "AI Resume Improver | Improve Your Resume with AI | HammerCV",
    },
    {
      name: "description",
      content:
        "Improve your resume with AI-powered suggestions from HammerCV. Refine your professional summary, work experience, education, skills, projects and certifications, then download your improved resume.",
    },
    {
      property: "og:type",
      content: "website",
    },
    {
      property: "og:title",
      content: "AI Resume Improver | HammerCV",
    },
    {
      property: "og:description",
      content:
        "Strengthen your professional resume with AI. Improve individual sections or refine your entire resume with HammerCV.",
    },
    {
      property: "og:url",
      content: "https://hammercv.vercel.app/improve-resume",
    },
    {
      name: "twitter:card",
      content: "summary",
    },
    {
      name: "twitter:title",
      content: "AI Resume Improver | HammerCV",
    },
    {
      name: "twitter:description",
      content:
        "Refine your resume with AI-powered suggestions and download your improved professional resume.",
    },
  ];
}

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
} from "docx";

import Navbar from "~/components/Navbar";
import { supabase } from "~/lib/supabase";
import { convertPdfToImage } from "~/lib/pdf2img";

type Resume = {
  id: string;
  company_name: string | null;
  job_title: string | null;
  created_at: string | null;
};

type SectionKey =
  | "professionalSummary"
  | "workExperience"
  | "education"
  | "skills"
  | "projects"
  | "certifications";

type ImprovementSection = {
  status: "improved" | "unchanged" | "not_found";
  original: string | null;
  improved: string | null;
  changed: boolean;
  reason?: string;
  jobRelevance?: string;
  unsupportedClaims?: string[];
};

type MissingQualification = {
  qualification: string;
  evidence: string;
  recommendation: string;
};

type ImprovementResponse = {
  success: boolean;
  improvementId?: string;
  improvementType?: "section" | "full";
  sections?: Record<string, ImprovementSection>;
  generalNotes?: string[];
  missingQualifications?: MissingQualification[];
  creditsUsed?: number;
  remaining?: number;
  alreadyCompleted?: boolean;
  error?: string;
  message?: string;
};

type PremiumCredits = {
  premium_credits_remaining: number;
  premium_status: string;
  premium_expires_at: string | null;
};

type ResumeImprovement = {
  id: string;
  resume_id: string;
  improvement_type: "section" | "full";
  selected_sections: string[] | null;
  created_at: string;
};

type ImprovementType = "section" | "full";
type ModalView = "choices" | "history";

const SECTIONS: {
  key: SectionKey;
  label: string;
  description: string;
  icon: string;
}[] = [
  {
    key: "professionalSummary",
    label: "Professional Summary",
    description: "Create a stronger first impression.",
    icon: "✦",
  },
  {
    key: "workExperience",
    label: "Work Experience",
    description: "Highlight achievements and responsibilities.",
    icon: "▤",
  },
  {
    key: "education",
    label: "Education",
    description: "Present your academic background.",
    icon: "▧",
  },
  {
    key: "skills",
    label: "Skills",
    description: "Showcase your professional strengths.",
    icon: "◈",
  },
  {
    key: "projects",
    label: "Projects",
    description: "Make your work stand out.",
    icon: "⌘",
  },
  {
    key: "certifications",
    label: "Certifications",
    description: "Highlight credentials and training.",
    icon: "◇",
  },
];

const SECTION_LABELS: Record<string, string> = Object.fromEntries(
  SECTIONS.map((section) => [section.key, section.label])
);

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
};

function safeFilename(value: string) {
  return (
    value
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 80) || "improved-resume"
  );
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

function getSectionContent(section: ImprovementSection) {
  if (section.status === "not_found") return "";
  return section.improved ?? section.original ?? "";
}

export default function ImproveResume() {
  const [userId, setUserId] = useState<string | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResume, setSelectedResume] = useState("");
  const [premium, setPremium] = useState<PremiumCredits | null>(null);

  const [selectedSections, setSelectedSections] = useState<SectionKey[]>([
    "professionalSummary",
  ]);

  const [improvementHistory, setImprovementHistory] = useState<
    ResumeImprovement[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [improving, setImproving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [downloading, setDownloading] = useState<"pdf" | "docx" | null>(
    null
  );

  const [error, setError] = useState("");
  const [result, setResult] = useState<ImprovementResponse | null>(null);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [modalView, setModalView] = useState<ModalView>("choices");
  const [activeImprovementType, setActiveImprovementType] =
    useState<ImprovementType>("section");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedResumeRecord = resumes.find(
    (resume) => resume.id === selectedResume
  );

  const premiumActive =
    premium !== null &&
    premium.premium_status === "active" &&
    premium.premium_expires_at !== null &&
    new Date(premium.premium_expires_at).getTime() > Date.now();

const selectedResumeTitle =
  selectedResumeRecord?.job_title ||
  selectedResumeRecord?.company_name ||
  "Selected resume";

const selectedResumeDisplayName =
  selectedResumeRecord?.company_name === "Resume Improvement" &&
  selectedResumeTitle !== "Selected resume"
    ? `${selectedResumeTitle.replace(/\.pdf$/i, "")}.pdf`
    : selectedResumeTitle;

  const creditBalance = premium?.premium_credits_remaining ?? 0;

  useEffect(() => {
    void loadPageData();
  }, []);

  function formatDate(date: string | null) {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  async function loadPageData() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        setError("Please log in to improve your resume.");
        return;
      }

      setUserId(user.id);

      const [resumeResponse, creditResponse, historyResponse] =
        await Promise.all([
          supabase
            .from("resumes")
            .select("id, company_name, job_title, created_at")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false }),

          supabase
            .from("user_credits")
            .select(
              "premium_credits_remaining, premium_status, premium_expires_at"
            )
            .eq("user_id", user.id)
            .maybeSingle(),

          supabase
            .from("resume_improvements")
            .select(
              "id, resume_id, improvement_type, selected_sections, created_at"
            )
            .eq("user_id", user.id)
            .order("created_at", { ascending: false }),
        ]);

      if (resumeResponse.error) throw resumeResponse.error;
      if (creditResponse.error) throw creditResponse.error;
      if (historyResponse.error) throw historyResponse.error;

      const loadedResumes = (resumeResponse.data ?? []) as Resume[];

      setResumes(loadedResumes);
      setPremium(creditResponse.data);
      setImprovementHistory(
        (historyResponse.data ?? []) as ResumeImprovement[]
      );

      if (loadedResumes.length > 0) {
        setSelectedResume((current) => {
          if (loadedResumes.some((resume) => resume.id === current)) {
            return current;
          }

          return loadedResumes[0].id;
        });
      }
    } catch (err) {
      console.error("Improve Resume page error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your resume information."
      );
    } finally {
      setLoading(false);
    }
  }

  async function refreshPremiumCredits() {
    if (!userId) return;

    const { data, error } = await supabase
      .from("user_credits")
      .select(
        "premium_credits_remaining, premium_status, premium_expires_at"
      )
      .eq("user_id", userId)
      .maybeSingle();

    if (!error) setPremium(data);
  }

  async function loadImprovementHistory(uid: string) {
    const { data, error } = await supabase
      .from("resume_improvements")
      .select(
        "id, resume_id, improvement_type, selected_sections, created_at"
      )
      .eq("user_id", uid)
      .order("created_at", { ascending: false });

    if (error) throw error;

    setImprovementHistory((data ?? []) as ResumeImprovement[]);
  }

  function toggleSection(section: SectionKey) {
    setSelectedSections((current) =>
      current.includes(section)
        ? current.filter((item) => item !== section)
        : [...current, section]
    );

    setResult(null);
    setError("");
  }

  function openResumeModal(type: ImprovementType) {
    setActiveImprovementType(type);
    setError("");
    setModalView("choices");
    setShowResumeModal(true);
  }

  function closeResumeModal() {
    if (uploadingResume) return;

    setShowResumeModal(false);
    setModalView("choices");
  }

  async function handleImprovementResumeUpload(file: File | null) {
    if (!file) return;

    setError("");

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a PDF file.");
      return;
    }

    if (file.size === 0 || file.size > 10 * 1024 * 1024) {
      setError("Your PDF must be smaller than 10 MB and cannot be empty.");
      return;
    }

    setUploadingResume(true);

    let imageUrl = "";
    let resumeSaved = false;
    const uploadedPaths: string[] = [];

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Please log in before uploading a resume.");
      }

      const resumeId = crypto.randomUUID();
      const resumePath = `${user.id}/${resumeId}/resume.pdf`;
      const imagePath = `${user.id}/${resumeId}/image.png`;

      const conversion = await convertPdfToImage(file);

      if (conversion.error || !conversion.file) {
        throw new Error(
          conversion.error || "Could not prepare your PDF preview."
        );
      }

      imageUrl = conversion.imageUrl;

      const { error: pdfError } = await supabase.storage
        .from("resumes")
        .upload(resumePath, file, {
          contentType: "application/pdf",
          upsert: false,
        });

      if (pdfError) throw pdfError;

      uploadedPaths.push(resumePath);

      const { error: imageError } = await supabase.storage
        .from("resumes")
        .upload(imagePath, conversion.file, {
          contentType: "image/png",
          upsert: false,
        });

      if (imageError) throw imageError;

      uploadedPaths.push(imagePath);

      const resumeTitle = file.name.replace(/\.pdf$/i, "");

      const { error: insertError } = await supabase
        .from("resumes")
        .insert({
          id: resumeId,
          user_id: user.id,
          company_name: "Resume Improvement",
          job_title: resumeTitle,
          job_description: null,
          resume_path: resumePath,
          image_path: imagePath,
          feedback: null,
        });

      if (insertError) throw insertError;

      resumeSaved = true;

      const newResume: Resume = {
        id: resumeId,
        company_name: "Resume Improvement",
        job_title: resumeTitle,
        created_at: new Date().toISOString(),
      };

      setResumes((current) => [newResume, ...current]);
      setSelectedResume(resumeId);
      setResult(null);
      setShowResumeModal(false);
      setModalView("choices");
    } catch (err) {
      console.error("Improvement resume upload error:", err);

      if (!resumeSaved && uploadedPaths.length > 0) {
        const { error: cleanupError } = await supabase.storage
          .from("resumes")
          .remove(uploadedPaths);

        if (cleanupError) {
          console.error("Storage cleanup error:", cleanupError);
        }
      }

      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload your resume. Please try again."
      );
    } finally {
      if (imageUrl) URL.revokeObjectURL(imageUrl);

      setUploadingResume(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function handleImproveResume(type: ImprovementType) {
    setError("");
    setResult(null);

    if (!userId) {
      setError("Please log in before continuing.");
      return;
    }

    if (!selectedResume) {
      setError("Please select a resume first.");
      openResumeModal(type);
      return;
    }

    if (type === "section" && selectedSections.length === 0) {
      setError("Please select at least one section to improve.");
      return;
    }

    const creditCost = type === "full" ? 2 : 1;

    if (!premiumActive) {
      setError(
        "An active Premium subscription is required for Resume Improvement."
      );
      return;
    }

    if (creditBalance < creditCost) {
      setError(
        `You need ${creditCost} ${
          creditCost === 1 ? "credit" : "credits"
        } for this improvement.`
      );
      return;
    }

    setActiveImprovementType(type);
    setImproving(true);

    try {
      const requestId = crypto.randomUUID();

      const { data, error: functionError } =
        await supabase.functions.invoke("improve-resume", {
          body: {
            resumeId: selectedResume,
            improvementType: type,
            ...(type === "section" ? { selectedSections } : {}),
            requestId,
          },
        });

      if (functionError) {
        let actualError = data?.message || data?.error || "";
        const context = (functionError as any).context;

        if (context && typeof context.clone === "function") {
          try {
            const responseBody = await context.clone().json();

            actualError =
              responseBody?.message ||
              responseBody?.error ||
              JSON.stringify(responseBody);
          } catch {
            try {
              actualError = await context.clone().text();
            } catch {
              // Retain the existing error.
            }
          }
        }

        console.error("Resume improvement backend error:", {
          functionError,
          data,
          actualError,
        });

        throw new Error(
          actualError ||
            functionError.message ||
            "Unable to improve your resume."
        );
      }

      const response = data as ImprovementResponse;

      if (!response?.success) {
        throw new Error(
          response?.message ||
            response?.error ||
            "Resume improvement failed."
        );
      }

      if (!response.sections) {
        throw new Error(
          "The improvement was saved, but the response did not contain resume sections. Please check your backend deployment."
        );
      }

      setResult({
        ...response,
        improvementType: type,
      });

      await Promise.all([
        refreshPremiumCredits(),
        loadImprovementHistory(userId),
      ]);

      window.setTimeout(() => {
        document
          .getElementById("improvement-result")
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
      }, 100);
    } catch (err) {
      console.error("Resume improvement error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while improving your resume."
      );

      await refreshPremiumCredits();
    } finally {
      setImproving(false);
    }
  }

function useHistoryResume(item: ResumeImprovement) {
  // Make sure the resume associated with this history entry still exists.
  const resumeExists = resumes.some(
    (resume) => resume.id === item.resume_id
  );

  if (!resumeExists) {
    setError(
      "The resume associated with this improvement could not be found. It may have been deleted."
    );
    return;
  }

  // Restore the resume and previous improvement type.
  setSelectedResume(item.resume_id);
  setActiveImprovementType(item.improvement_type);

  // Restore the exact section selection for section-wise improvements.
  if (item.improvement_type === "section") {
    const validSections = (item.selected_sections ?? []).filter(
      (key): key is SectionKey =>
        SECTIONS.some((section) => section.key === key)
    );

    setSelectedSections(validSections);
  }

  // Clear previous results and close any open resume-selection modal.
  setResult(null);
  setError("");
  setShowResumeModal(false);
  setModalView("choices");

  // Guide the user back to the improvement options.
  window.setTimeout(() => {
    document
      .getElementById("improvement-options")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }, 150);
}

  function getDocumentSections() {
    if (!result?.sections) return [];

    return SECTIONS.map((definition) => ({
      ...definition,
      content: getSectionContent(
        result.sections![definition.key] ?? {
          status: "not_found",
          original: null,
          improved: null,
          changed: false,
        }
      ),
    })).filter((section) => section.content.trim().length > 0);
  }

  async function downloadDocx() {
    if (!result?.sections) {
      setError("Complete a resume improvement before downloading.");
      return;
    }

    const sections = getDocumentSections();

    if (sections.length === 0) {
      setError("No resume content is available to download.");
      return;
    }

    setDownloading("docx");
    setError("");

    try {
      const children: Paragraph[] = [
        new Paragraph({
          text: "PROFESSIONAL RESUME",
          heading: HeadingLevel.TITLE,
          alignment: AlignmentType.CENTER,
          spacing: { after: 300 },
        }),
      ];

      for (const section of sections) {
        children.push(
          new Paragraph({
            text: section.label.toUpperCase(),
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 300, after: 120 },
          })
        );

        const lines = section.content.split(/\r?\n/);

        for (const line of lines) {
          const cleanedLine = line.trim();

          if (!cleanedLine) {
            children.push(new Paragraph({ text: "" }));
            continue;
          }

          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: cleanedLine,
                  size: 22,
                }),
              ],
              spacing: { after: 100, line: 320 },
            })
          );
        }
      }

      const document = new Document({
        creator: "HammerCV",
        title: "Improved Resume",
        description: "AI-improved resume generated by HammerCV",
        sections: [
          {
            properties: {},
            children,
          },
        ],
      });

      const blob = await Packer.toBlob(document);
      const url = URL.createObjectURL(blob);
      const anchor = window.document.createElement("a");

      anchor.href = url;
      anchor.download = `${safeFilename(selectedResumeTitle)}-improved.docx`;

      window.document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("DOCX download error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to generate your Word document."
      );
    } finally {
      setDownloading(null);
    }
  }

  function downloadPdf() {
    if (!result?.sections) {
      setError("Complete a resume improvement before downloading.");
      return;
    }

    const sections = getDocumentSections();

    if (sections.length === 0) {
      setError("No resume content is available to download.");
      return;
    }

    setError("");

    const popup = window.open("", "_blank");

    if (!popup) {
      setError(
        "Your browser blocked the print window. Please allow pop-ups for this website and try again."
      );
      return;
    }

    const sectionHtml = sections
      .map(
        (section) => `
          <section class="resume-section">
            <h2>${escapeHtml(section.label)}</h2>
            <div class="resume-content">${escapeHtml(section.content)}</div>
          </section>
        `
      )
      .join("");

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <title>Improved Resume</title>
        <style>
          @page { size: A4; margin: 18mm; }
          * { box-sizing: border-box; }
          body {
            font-family: Arial, Helvetica, sans-serif;
            color: #20202a;
            font-size: 10.5pt;
            line-height: 1.65;
            margin: 0;
          }
          h1 {
            font-size: 22pt;
            text-align: center;
            margin: 0 0 24px;
            padding-bottom: 12px;
            border-bottom: 2px solid #6841b5;
          }
          h2 {
            font-size: 12pt;
            color: #56349b;
            text-transform: uppercase;
            letter-spacing: 1px;
            padding-bottom: 5px;
            border-bottom: 1px solid #ddd5ee;
            margin: 20px 0 9px;
          }
          .resume-content {
            white-space: pre-wrap;
            overflow-wrap: anywhere;
          }
          .resume-section { page-break-inside: avoid; }
          @media print {
            body {
              print-color-adjust: exact;
              -webkit-print-color-adjust: exact;
            }
          }
        </style>
      </head>
      <body>
        <h1>Professional Resume</h1>
        ${sectionHtml}
        <script>
          window.onload = function () {
            window.focus();
            window.print();
          };
        <\/script>
      </body>
      </html>
    `;

    popup.document.open();
    popup.document.write(html);
    popup.document.close();
  }

  const historyTitle = (item: ResumeImprovement) => {
    const resume = resumes.find((r) => r.id === item.resume_id);

    return resume?.job_title || resume?.company_name || "Resume";
  };

  const cardClass =
    "rounded-3xl border border-slate-200/80 bg-white/90 shadow-[0_12px_40px_rgba(36,31,75,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.035] dark:shadow-[0_12px_40px_rgba(0,0,0,0.15)]";

  const buttonClass =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-violet-500/30 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0";

  return (
    <>
      <Navbar />

      <main className="relative min-h-screen w-full overflow-hidden bg-[#f8f9ff] pb-16 text-slate-900 dark:bg-[#080b18] dark:text-white">
        {/* Background decoration */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-48 top-20 h-96 w-96 rounded-full bg-violet-300/20 blur-[110px] dark:bg-violet-600/10" />
          <div className="absolute -right-48 top-[550px] h-[500px] w-[500px] rounded-full bg-blue-300/20 blur-[120px] dark:bg-blue-600/10" />
          <div className="absolute left-1/3 top-[1100px] h-80 w-80 rounded-full bg-fuchsia-300/10 blur-[110px] dark:bg-fuchsia-600/5" />
        </div>

        <div className="relative mx-auto w-full max-w-none px-4 pt-7 sm:px-6 sm:pt-9 lg:px-10 xl:px-14 2xl:px-16">
          {/* Page heading */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="mb-8 flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between"
          >
            <motion.div variants={fadeUp} className="min-w-0">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-violet-700 dark:border-violet-400/20 dark:bg-violet-400/10 dark:text-violet-300">
                <span className="animate-pulse">✦</span>
                AI-powered career toolkit
              </div>

              <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                Improve Your{" "}
                <span className="bg-gradient-to-r from-violet-600 via-blue-600 to-fuchsia-500 bg-clip-text text-transparent dark:from-violet-400 dark:via-blue-400 dark:to-fuchsia-400">
                  Resume
                </span>
              </h1>

              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
                Turn your experience into a stronger professional story.
                Refine individual sections or upgrade your entire resume
                with AI-powered suggestions.
              </p>
            </motion.div>

            <motion.div
              variants={fadeUp}
              whileHover={{ y: -3 }}
              className="flex w-full items-center gap-4 rounded-2xl border border-violet-200/80 bg-white/90 p-4 shadow-lg shadow-violet-500/5 backdrop-blur-xl dark:border-violet-400/20 dark:bg-white/[0.045] sm:w-fit sm:min-w-[250px]"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-xl text-white shadow-lg shadow-violet-500/25">
                ✦
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Available Premium credits
                </p>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <span className="text-2xl font-black tabular-nums">
                    {creditBalance}
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    credits
                  </span>
                </div>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                  premiumActive
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300"
                    : "bg-rose-50 text-rose-700 dark:bg-rose-400/10 dark:text-rose-300"
                }`}
              >
                {premiumActive ? "ACTIVE" : "INACTIVE"}
              </span>
            </motion.div>
          </motion.div>

          {/* Hero banner */}
          <motion.section
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="relative mb-8 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#21134b] via-[#48228b] to-[#3159c9] p-6 text-white shadow-2xl shadow-violet-900/15 sm:p-9 lg:p-11"
          >
            <div className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border-[45px] border-white/[0.06]" />
            <div className="pointer-events-none absolute -bottom-32 right-1/3 h-72 w-72 rounded-full bg-fuchsia-400/20 blur-3xl" />
            <div className="pointer-events-none absolute right-[18%] top-8 h-24 w-24 rounded-full bg-blue-300/10 blur-2xl" />

            <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
              <div className="max-w-3xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-violet-100 backdrop-blur-md">
                  <span>✧</span> Make every section count
                </span>

                <h2 className="mt-5 text-2xl font-black leading-tight sm:text-3xl lg:text-4xl">
                  Your next opportunity starts with a stronger resume.
                </h2>

                <p className="mt-4 max-w-2xl text-sm leading-7 text-violet-100/85 sm:text-base">
                  Refine your achievements, sharpen your professional
                  story, and present your experience with confidence.
                  Your original resume stays unchanged.
                </p>

                <div className="mt-6 flex flex-wrap gap-3 text-xs font-medium text-white/90">
                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-2">
                    ✓ AI-powered suggestions
                  </span>
                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-2">
                    ✓ Section-by-section control
                  </span>
                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-2">
                    ✓ Downloadable results
                  </span>
                </div>
              </div>

              <motion.div
                animate={{ y: [0, -9, 0], rotate: [0, 2, 0] }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="hidden h-40 w-40 items-center justify-center rounded-[32px] border border-white/20 bg-white/10 text-7xl shadow-2xl backdrop-blur-xl lg:flex"
              >
                📄
              </motion.div>
            </div>
          </motion.section>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10, height: 0 }}
                animate={{ opacity: 1, y: 0, height: "auto" }}
                exit={{ opacity: 0, y: -10, height: 0 }}
                role="alert"
                className="mb-6 flex items-start gap-3 overflow-hidden rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-300"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-100 font-bold dark:bg-rose-400/15">
                  !
                </span>
                <p className="break-words pt-0.5">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {loading ? (
            <div className={`${cardClass} p-12 text-center`}>
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-[3px] border-violet-200 border-t-violet-600 dark:border-white/10 dark:border-t-violet-400" />
              <p className="mt-5 text-sm font-medium text-slate-500 dark:text-slate-400">
                Loading your resumes and Premium credits...
              </p>
            </div>
          ) : (
            <>
            

              {/* Improvement heading */}
<div
  id="improvement-options"
  className="mb-5 scroll-mt-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"
>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-600 dark:text-violet-400">
                    Choose your improvement
                  </p>
                  <h2 className="mt-1 text-xl font-black sm:text-2xl">
                    How would you like to improve your resume?
                  </h2>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Your original resume will remain unchanged.
                </p>
              </div>

              {/* Improvement cards */}
              <motion.div
                initial="hidden"
                animate="visible"
                variants={stagger}
                className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-2"
              >
                {/* Section-wise improvement */}
                <motion.section
                  variants={fadeUp}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.25 }}
                  className="relative flex min-w-0 flex-col overflow-hidden rounded-[28px] border border-violet-200 bg-white p-6 shadow-[0_15px_45px_rgba(109,40,217,0.07)] dark:border-violet-400/25 dark:bg-white/[0.035] sm:p-8"
                >
                  <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-violet-100/70 blur-3xl dark:bg-violet-500/10" />

                  <div className="relative">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-xl text-white shadow-lg shadow-violet-500/20">
                          ◈
                        </div>
                        <div>
                          <h3 className="text-lg font-black sm:text-xl">
                            Section-wise Improvement
                          </h3>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Improve only what you need.
                          </p>
                        </div>
                      </div>

                      <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700 dark:bg-violet-400/10 dark:text-violet-300">
                        1 credit
                      </span>
                    </div>

                    <p className="mt-6 text-sm leading-6 text-slate-500 dark:text-slate-400">
                      Select the sections you want AI to refine. You stay
                      in control of which parts of your resume are updated.
                    </p>

                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                      {SECTIONS.map((section) => {
                        const checked = selectedSections.includes(
                          section.key
                        );

                        return (
                          <label
                            key={section.key}
                            className={`group flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-all duration-200 ${
                              checked
                                ? "border-violet-400 bg-gradient-to-br from-violet-50 to-blue-50/60 shadow-sm dark:border-violet-400/50 dark:from-violet-500/15 dark:to-blue-500/10"
                                : "border-slate-200 bg-white/60 hover:border-violet-300 hover:bg-violet-50/50 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-violet-400/30 dark:hover:bg-violet-500/5"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleSection(section.key)}
                              className="mt-1 h-4 w-4 shrink-0 rounded accent-violet-600"
                            />

                            <span className="min-w-0">
                              <span className="block text-sm font-bold">
                                <span className="mr-1.5 text-violet-600 dark:text-violet-400">
                                  {section.icon}
                                </span>
                                {section.label}
                              </span>
                              <span className="mt-1 block text-xs leading-5 text-slate-500 dark:text-slate-400">
                                {section.description}
                              </span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="relative mt-auto border-t border-slate-100 pt-5 dark:border-white/10">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <strong className="text-violet-600 dark:text-violet-300">
                        {selectedSections.length}
                      </strong>{" "}
                      section{selectedSections.length === 1 ? "" : "s"}{" "}
                      selected · One credit per request
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        if (!selectedResume) {
                          openResumeModal("section");
                          return;
                        }

                        void handleImproveResume("section");
                      }}
                      disabled={
                        improving ||
                        (selectedResume !== "" &&
                          (!premiumActive || creditBalance < 1)) ||
                        selectedSections.length === 0
                      }
                      className={`${buttonClass} mt-4 w-full`}
                    >
                      <span>✦</span>
                      Improve Selected Sections
                      <span>→</span>
                    </button>
                  </div>
                </motion.section>

                {/* Full resume improvement */}
                <motion.section
                  variants={fadeUp}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.25 }}
                  className="relative flex min-w-0 flex-col overflow-hidden rounded-[28px] border border-blue-200 bg-white p-6 shadow-[0_15px_45px_rgba(59,130,246,0.07)] dark:border-blue-400/20 dark:bg-white/[0.035] sm:p-8"
                >
                  <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-fuchsia-100/70 blur-3xl dark:bg-fuchsia-500/10" />

                  <span className="absolute right-0 top-0 rounded-bl-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-[10px] font-black tracking-wider text-white shadow-lg">
                    RECOMMENDED
                  </span>

                  <div className="relative">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500 to-violet-600 text-xl text-white shadow-lg shadow-fuchsia-500/20">
                        ✧
                      </div>
                      <div>
                        <h3 className="text-lg font-black sm:text-xl">
                          Full Resume Improvement
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          A complete professional upgrade.
                        </p>
                      </div>
                    </div>

                    <p className="mt-6 text-sm leading-6 text-slate-500 dark:text-slate-400">
                      Give your entire resume a consistent, polished
                      upgrade across all six supported sections.
                    </p>

                    <div className="my-6 overflow-hidden rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 via-blue-50 to-fuchsia-50 p-6 dark:border-white/10 dark:from-violet-500/10 dark:via-blue-500/10 dark:to-fuchsia-500/10">
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-600 dark:text-violet-300">
                        One complete upgrade
                      </p>

                      <p className="mt-2 text-4xl font-black">
                        2{" "}
                        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                          credits
                        </span>
                      </p>

                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        Improve all supported resume sections together.
                      </p>
                    </div>

                    <ul className="mb-7 grid gap-3 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2">
                      {[
                        "Professional summary",
                        "Work experience",
                        "Skills and projects",
                        "Education and certifications",
                        "Consistent professional tone",
                        "Improved presentation",
                      ].map((item) => (
                        <li key={item} className="flex items-center gap-2">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
                            ✓
                          </span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!selectedResume) {
                        openResumeModal("full");
                        return;
                      }

                      void handleImproveResume("full");
                    }}
                    disabled={
                      improving ||
                      (selectedResume !== "" &&
                        (!premiumActive || creditBalance < 2))
                    }
                    className={`${buttonClass} relative mt-auto w-full`}
                  >
                    <span>✧</span>
                    Improve Full Resume
                    <span>→</span>
                  </button>
                </motion.section>
              </motion.div>

              {/* Selected resume */}
              <motion.section
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                className={`${cardClass} mb-9 p-5 sm:p-6`}
              >
                <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-blue-100 text-2xl text-violet-700 dark:from-violet-500/20 dark:to-blue-500/20 dark:text-violet-300">
                      📄
                    </div>

                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-violet-600 dark:text-violet-400">
                        Selected resume
                      </p>

                      <p className="mt-1 truncate text-lg font-bold">
                        {selectedResumeRecord
                          ? selectedResumeDisplayName
                          : "No resume selected"}
                      </p>

                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {selectedResumeRecord
                          ? `Uploaded ${formatDate(selectedResumeRecord.created_at)}`
                          : "Choose a PDF from your computer or Resume History."}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openResumeModal("section")}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-5 py-3 text-sm font-bold text-violet-700 transition-all hover:-translate-y-0.5 hover:border-violet-400 hover:bg-violet-100 dark:border-violet-400/20 dark:bg-violet-500/10 dark:text-violet-300 dark:hover:bg-violet-500/20"
                  >
                    {selectedResumeRecord ? "Change Resume" : "Choose Resume"}
                    <span>→</span>
                  </button>
                </div>
              </motion.section>
              
            

              {/* Improvement history */}
              <motion.section
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className={`${cardClass} mt-10 overflow-hidden`}
              >
                <div className="flex flex-col gap-3 border-b border-slate-100 p-5 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-600 dark:text-violet-400">
                      Your activity
                    </p>
                    <h2 className="mt-1 text-xl font-black sm:text-2xl">
                      Improvement History
                    </h2>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Revisit your completed AI resume improvements.
                    </p>
                    
                  </div>

                  <span className="w-fit rounded-full border border-violet-200 bg-violet-50 px-4 py-2 text-xs font-bold text-violet-700 dark:border-violet-400/20 dark:bg-violet-400/10 dark:text-violet-300">
                    {improvementHistory.length} improvement
                    {improvementHistory.length === 1 ? "" : "s"}
                  </span>
                </div>

                {improvementHistory.length === 0 ? (
                  <div className="p-12 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-blue-100 text-3xl text-violet-700 dark:from-violet-500/15 dark:to-blue-500/15 dark:text-violet-300">
                      ✦
                    </div>

                    <h3 className="mt-5 text-lg font-bold">
                      No improvements yet
                    </h3>

                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                      Your completed AI resume improvements will appear
                      here. Start with a section or improve your full resume.
                    </p>
                  </div>
                ) : (
                  <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={stagger}
                    className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-7 xl:grid-cols-3"
                  >
                    {improvementHistory.map((item) => {
                      const sectionNames = (
                        item.selected_sections ?? []
                      )
                        .map((key) => SECTION_LABELS[key] || key)
                        .join(", ");

                      return (
                        <motion.article
                          key={item.id}
                          variants={fadeUp}
                          whileHover={{ y: -4 }}
                          className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white/80 p-5 transition-all hover:border-violet-300 hover:shadow-xl hover:shadow-violet-500/5 dark:border-white/10 dark:bg-white/[0.025] dark:hover:border-violet-400/30"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-blue-100 text-lg text-violet-700 dark:from-violet-500/15 dark:to-blue-500/15 dark:text-violet-300">
                              ▤
                            </div>

                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
                              ✓ Completed
                            </span>
                          </div>

                          <div className="mt-4 min-w-0 flex-1">
                            <h3 className="truncate text-sm font-bold">
                              {historyTitle(item)}
                            </h3>

                            <p className="mt-2 text-xs font-bold text-violet-600 dark:text-violet-300">
                              {item.improvement_type === "full"
                                ? "Full resume improvement"
                                : "Section-wise improvement"}
                            </p>

                            {sectionNames &&
                              item.improvement_type === "section" && (
                                <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                                  {sectionNames}
                                </p>
                              )}

                            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                              Completed {formatDate(item.created_at)}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => useHistoryResume(item)}
                            className="mt-5 w-full rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-xs font-bold text-violet-700 transition-all hover:border-violet-400 hover:bg-violet-100 dark:border-violet-400/20 dark:bg-violet-500/10 dark:text-violet-300 dark:hover:bg-violet-500/20"
                          >
                            Use this resume again →
                          </button>
                        </motion.article>
                      );
                    })}
                  </motion.div>
                )}
              </motion.section>

  {/* Credit information */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.035] sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="text-sm text-slate-600 dark:text-slate-300">
                  Available Premium credits:{" "}
                  <strong className="font-black text-slate-900 dark:text-white">
                    {creditBalance}
                  </strong>
                </span>

                {!premiumActive ? (
                  <span className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400">
                    <span>⚠</span>
                    Active Premium subscription required
                  </span>
                ) : (
                  <span className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <span>✓</span>
                    Premium subscription active
                  </span>
                )}
              </motion.div>
              
              {/* Improvement results */}
              {result?.sections && (
                <motion.section
                  id="improvement-result"
                  initial={{ opacity: 0, y: 25 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                  className="mt-12 scroll-mt-8"
                >
                  <div className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-600 dark:text-violet-400">
                        Completed improvement
                      </p>

                      <h2 className="mt-1 text-2xl font-black sm:text-3xl">
                        Your resume,{" "}
                        <span className="bg-gradient-to-r from-violet-600 to-blue-600 bg-clip-text text-transparent dark:from-violet-400 dark:to-blue-400">
                          refined
                        </span>
                      </h2>

                      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        Review your improved content and download your
                        formatted resume.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => void downloadDocx()}
                        disabled={downloading !== null}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-violet-200 bg-white px-5 py-3 text-sm font-bold text-violet-700 transition-all hover:-translate-y-0.5 hover:bg-violet-50 disabled:opacity-50 dark:border-violet-400/20 dark:bg-white/5 dark:text-violet-300 dark:hover:bg-violet-500/10"
                      >
                        {downloading === "docx"
                          ? "Preparing..."
                          : "↓ Download DOCX"}
                      </button>

                      <button
                        type="button"
                        onClick={downloadPdf}
                        disabled={downloading !== null}
                        className={buttonClass}
                      >
                        ↓ Download PDF
                      </button>
                    </div>
                  </div>

                  <div className="mb-6 rounded-2xl border border-blue-200 bg-blue-50/80 p-4 text-sm leading-6 text-blue-800 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-200">
                    <strong>Document formatting:</strong> The downloads
                    create a clean, professionally formatted resume using
                    the extracted resume content. The layout may differ
                    from your original PDF. For PDF, choose "Save as PDF"
                    in the browser's print window.
                  </div>

                  <div className="space-y-5">
                    {SECTIONS.map((definition) => {
                      const section = result.sections?.[definition.key];

                      if (!section) return null;

                      return (
                        <motion.article
                          key={definition.key}
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`${cardClass} p-5 sm:p-7`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <h3 className="text-base font-black sm:text-lg">
                              {definition.icon} {definition.label}
                            </h3>

                            <span
                              className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${
                                section.status === "improved"
                                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300"
                                  : section.status === "unchanged"
                                    ? "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                                    : "bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300"
                              }`}
                            >
                              {section.status === "improved"
                                ? "✓ Improved"
                                : section.status === "unchanged"
                                  ? "Unchanged"
                                  : "Not found in resume"}
                            </span>
                          </div>

                          {section.status !== "not_found" && (
                            <div className="mt-5 grid gap-5 lg:grid-cols-2">
                              <div className="min-w-0">
                                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">
                                  Original content
                                </p>

                                <div className="min-h-32 whitespace-pre-wrap break-words rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-sm leading-7 text-slate-600 dark:border-white/10 dark:bg-white/[0.025] dark:text-slate-300">
                                  {section.original ||
                                    "No original content provided."}
                                </div>
                              </div>

                              <div className="min-w-0">
                                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.15em] text-violet-600 dark:text-violet-400">
                                  Improved content
                                </p>

                                <div className="min-h-32 whitespace-pre-wrap break-words rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50/80 to-blue-50/60 p-4 text-sm leading-7 text-slate-800 dark:border-violet-400/20 dark:from-violet-500/[0.08] dark:to-blue-500/[0.05] dark:text-slate-100">
                                  {section.improved ||
                                    "No revised content returned."}
                                </div>
                              </div>
                            </div>
                          )}

                          {section.reason && (
                            <p className="mt-4 text-sm leading-6 text-slate-500 dark:text-slate-400">
                              <strong className="text-slate-800 dark:text-slate-200">
                                Why this change:
                              </strong>{" "}
                              {section.reason}
                            </p>
                          )}

                          {section.jobRelevance && (
                            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                              <strong className="text-slate-800 dark:text-slate-200">
                                Relevance:
                              </strong>{" "}
                              {section.jobRelevance}
                            </p>
                          )}
                        </motion.article>
                      );
                    })}
                  </div>

                  {result.generalNotes &&
                    result.generalNotes.length > 0 && (
                      <div className={`${cardClass} mt-6 p-6`}>
                        <h3 className="text-lg font-black">
                          General suggestions
                        </h3>

                        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-600 dark:text-slate-300">
                          {result.generalNotes.map((note, index) => (
                            <li key={index}>{note}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {result.missingQualifications &&
                    result.missingQualifications.length > 0 && (
                      <div className="mt-6 rounded-3xl border border-amber-200 bg-amber-50/70 p-6 dark:border-amber-400/20 dark:bg-amber-400/[0.06]">
                        <h3 className="text-lg font-black">
                          Qualifications to consider
                        </h3>

                        <div className="mt-4 space-y-3">
                          {result.missingQualifications.map(
                            (item, index) => (
                              <article
                                key={index}
                                className="rounded-2xl border border-amber-200/70 bg-white/70 p-4 dark:border-amber-400/10 dark:bg-black/10"
                              >
                                <h4 className="font-bold">
                                  {item.qualification}
                                </h4>

                                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                                  <strong>Resume evidence:</strong>{" "}
                                  {item.evidence}
                                </p>

                                <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                                  <strong>Recommendation:</strong>{" "}
                                  {item.recommendation}
                                </p>
                              </article>
                            )
                          )}
                        </div>
                      </div>
                    )}

                  <p className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/[0.07] dark:text-emerald-300">
                    ✓ Resume improvement completed successfully.{" "}
                    {result.creditsUsed ?? 0} Premium{" "}
                    {result.creditsUsed === 1 ? "credit" : "credits"} used.
                  </p>
                </motion.section>
              )}
            </>
          )}
        </div>
      </main>

      {/* Resume selection modal */}
      <AnimatePresence>
        {showResumeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/75 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-modal-title"
            onClick={(event) => {
              if (
                event.target === event.currentTarget &&
                !uploadingResume
              ) {
                closeResumeModal();
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 25, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              className="relative my-auto w-full max-w-lg rounded-[28px] border border-violet-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#151626] sm:p-8"
            >
              <button
                type="button"
                disabled={uploadingResume}
                onClick={closeResumeModal}
                className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xl text-slate-600 transition hover:bg-slate-200 disabled:opacity-50 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
                aria-label="Close"
              >
                ×
              </button>

              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-blue-100 text-2xl text-violet-700 dark:from-violet-500/20 dark:to-blue-500/20 dark:text-violet-300">
                📄
              </div>

              <h2
                id="resume-modal-title"
                className="text-2xl font-black"
              >
                {modalView === "choices"
                  ? "Choose your resume"
                  : "Resume History"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                {modalView === "choices"
                  ? "Upload a new PDF or select a resume already saved in your account."
                  : "Choose a previously uploaded resume."}
              </p>

              {modalView === "choices" ? (
                <div className="mt-7 space-y-4">
                  <button
                    type="button"
                    disabled={uploadingResume}
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full items-center gap-4 rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-50 to-blue-50 p-5 text-left transition-all hover:-translate-y-0.5 hover:border-violet-400 hover:shadow-lg hover:shadow-violet-500/10 disabled:opacity-60 dark:border-violet-400/20 dark:from-violet-500/10 dark:to-blue-500/10 dark:hover:bg-violet-500/15"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-2xl text-violet-700 shadow-sm dark:bg-white/10 dark:text-violet-300">
                      ↑
                    </span>

                    <span>
                      <span className="block font-bold">
                        Choose from Computer
                      </span>
                      <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                        Upload a new PDF resume.
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={uploadingResume}
                    onClick={() => setModalView("history")}
                    className="flex w-full items-center gap-4 rounded-2xl border border-slate-200 p-5 text-left transition-all hover:-translate-y-0.5 hover:border-violet-300 hover:bg-slate-50 disabled:opacity-60 dark:border-white/10 dark:hover:border-violet-400/30 dark:hover:bg-white/5"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-2xl dark:bg-white/10">
                      ▤
                    </span>

                    <span>
                      <span className="block font-bold">
                        Choose from Resume History
                      </span>
                      <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                        Select a previously uploaded resume.
                      </span>
                    </span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,application/pdf"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0] ?? null;
                      void handleImprovementResumeUpload(file);
                    }}
                  />

                  {uploadingResume && (
                    <div className="flex items-center justify-center gap-3 rounded-xl bg-violet-50 p-4 text-sm font-semibold text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-violet-200 border-t-violet-600" />
                      Uploading and preparing your resume...
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => setModalView("choices")}
                    className="mb-4 text-sm font-bold text-violet-600 hover:underline dark:text-violet-300"
                  >
                    ← Back to choices
                  </button>

                  {resumes.length === 0 ? (
                    <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500 dark:bg-white/5 dark:text-slate-400">
                      No saved resumes found. Choose from Computer to
                      upload one.
                    </p>
                  ) : (
                    <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
                      {resumes.map((resume) => (
                        <button
                          key={resume.id}
                          type="button"
                          onClick={() => {
                            setSelectedResume(resume.id);
                            setResult(null);
                            setError("");
                            closeResumeModal();
                          }}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all ${
                            selectedResume === resume.id
                              ? "border-violet-400 bg-violet-50 dark:bg-violet-500/10"
                              : "border-slate-200 hover:border-violet-300 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5"
                          }`}
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-bold">
                              {resume.job_title ||
                                resume.company_name ||
                                "Untitled Resume"}
                            </span>
                            <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                              Uploaded {formatDate(resume.created_at)}
                            </span>
                          </span>

                          <span className="shrink-0 text-xs font-bold text-violet-600 dark:text-violet-300">
                            {selectedResume === resume.id
                              ? "✓ Selected"
                              : "Select →"}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <p className="mt-6 text-center text-xs text-slate-400">
                Your original resume is kept unchanged.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI processing modal */}
      <AnimatePresence>
        {improving && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label="AI resume improvement in progress"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-[28px] border border-violet-200 bg-white p-8 text-center shadow-2xl dark:border-violet-400/20 dark:bg-[#151626]"
            >
              <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
                <div className="absolute inset-0 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600 dark:border-white/10 dark:border-t-violet-400" />
                <span className="text-3xl text-violet-600 dark:text-violet-300">
                  ✦
                </span>
              </div>

              <h2 className="mt-7 text-xl font-black">
                AI is improving your resume
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
                {activeImprovementType === "full"
                  ? "Analyzing and improving all supported resume sections..."
                  : "Analyzing your selected sections and refining their content..."}
              </p>

              <div className="mt-6 h-2 overflow-hidden rounded-full bg-violet-100 dark:bg-white/10">
                <div className="h-full w-1/2 animate-pulse rounded-full bg-gradient-to-r from-violet-500 via-blue-500 to-fuchsia-500" />
              </div>

              <p className="mt-4 text-xs text-slate-400">
                Please keep this page open while the AI works.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
