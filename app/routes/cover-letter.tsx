import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, MouseEvent } from "react";
import type { Route } from "./+types/cover-letter";

import Navbar from "../components/Navbar";
import { supabase } from "~/lib/supabase";
import { generateUUID } from "~/lib/utils";
import { convertPdfToImage } from "~/lib/pdf2img";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
} from "docx";
import { jsPDF } from "jspdf";


export function meta({}: Route.MetaArgs) {
  return [
    {
      title: "AI Cover Letter Generator | Create Job-Specific Cover Letters | HammerCV",
    },
    {
      name: "description",
      content:
        "Create a tailored professional cover letter with HammerCV's AI cover letter generator. Add job details, optionally upload your resume, choose your writing tone, and download your cover letter.",
    },
    {
      property: "og:type",
      content: "website",
    },
    {
      property: "og:site_name",
      content: "HammerCV",
    },
    {
      property: "og:title",
      content: "AI Cover Letter Generator | HammerCV",
    },
    {
      property: "og:description",
      content:
        "Generate personalized, job-specific cover letters with AI. Choose your writing tone and download your application document.",
    },
    {
      property: "og:url",
      content: "https://hammercv.vercel.app/cover-letter",
    },
    {
      name: "twitter:card",
      content: "summary",
    },
    {
      name: "twitter:title",
      content: "AI Cover Letter Generator | HammerCV",
    },
    {
      name: "twitter:description",
      content:
        "Create professional, personalized cover letters for your job applications with HammerCV.",
    },
  ];
}


type ResumeRecord = {
  id: string;
  resume_path?: string;
  image_path?: string;
  file_name?: string;
  name?: string;
  title?: string;
  job_title?: string;
  created_at?: string;
};

type CoverLetterRecord = {
  id: string;
  job_title: string;
  company_name: string;
  content: string;
  tone: string;
  status: string;
  created_at: string;
};

type Tone = "professional" | "confident" | "enthusiastic";

const MAX_PDF_SIZE = 10 * 1024 * 1024;

const tones: {
  value: Tone;
  label: string;
  description: string;
  icon: string;
}[] = [
  {
    value: "professional",
    label: "Professional",
    description: "Polished and formal",
    icon: "✦",
  },
  {
    value: "confident",
    label: "Confident",
    description: "Strong and persuasive",
    icon: "⚡",
  },
  {
    value: "enthusiastic",
    label: "Enthusiastic",
    description: "Positive and engaging",
    icon: "✧",
  },
];

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function safeFileName(value: string) {
  return (
    value
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
      .replace(/\s+/g, "-") || "Cover-Letter"
  );
}

export default function CoverLetter() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const [userId, setUserId] = useState("");
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [history, setHistory] = useState<CoverLetterRecord[]>([]);

  const [selectedResume, setSelectedResume] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [tone, setTone] = useState<Tone>("professional");

  const [content, setContent] = useState("");
  const [activeHistoryId, setActiveHistoryId] = useState("");
  const [credits, setCredits] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshingHistory, setRefreshingHistory] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generationPopup, setGenerationPopup] = useState<"generating" | "success" | "failed" | null>(null);
  const [generationMessage, setGenerationMessage] = useState("");
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [uploadedResumeName, setUploadedResumeName] = useState("");

  const [copySuccess, setCopySuccess] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const selectedResumeData = useMemo(
    () => resumes.find((resume) => resume.id === selectedResume),
    [resumes, selectedResume],
  );

  const displayResumeName = (resume: ResumeRecord) =>
    resume.file_name ||
    resume.name ||
    resume.title ||
    resume.job_title ||
    "My Resume";

  const loadPageData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError("Please sign in to use the Cover Letter Generator.");
        return;
      }

      setUserId(user.id);

      const [resumeResponse, creditResponse, historyResponse] =
        await Promise.all([
          supabase
            .from("resumes")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false }),

          supabase
            .from("user_credits")
            .select("*")
            .eq("user_id", user.id)
            .maybeSingle(),

          supabase
            .from("cover_letters")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(10),
        ]);

      if (resumeResponse.error) {
        console.error("Resume loading error:", resumeResponse.error);
      } else {
        setResumes((resumeResponse.data ?? []) as ResumeRecord[]);
        setSelectedResume("");
      }

      if (creditResponse.error) {
        console.error("Credit loading error:", creditResponse.error);
      } else {
        const remaining =
          creditResponse.data?.premium_credits_remaining;

        setCredits(typeof remaining === "number" ? remaining : 0);
      }

      if (historyResponse.error) {
        console.error("History loading error:", historyResponse.error);
      } else {
        setHistory(
          (historyResponse.data ?? []) as CoverLetterRecord[],
        );
      }
    } catch (err) {
      console.error("Page loading error:", err);
      setError("Unable to load your cover letter workspace.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPageData();
  }, [loadPageData]);

  // Upload a PDF directly from the user's computer.
  const handleResumeUpload = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    // Allow selecting the same file again later.
    event.target.value = "";

    if (!file) return;

    setError("");
    setSuccess("");

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setError("Please select a PDF file.");
      return;
    }

    if (file.size > MAX_PDF_SIZE) {
      setError("Your PDF must be smaller than 10 MB.");
      return;
    }

    if (file.size === 0) {
      setError("The selected PDF is empty.");
      return;
    }

    if (!userId) {
      setError("Please sign in before uploading a resume.");
      return;
    }

    setUploadingResume(true);
    setUploadStatus("Checking your PDF...");

    let imageUrl = "";
    const uploadedPaths: string[] = [];

    try {
      // Check the actual PDF signature.
      const header = new Uint8Array(
        await file.slice(0, 5).arrayBuffer(),
      );

      const signature = new TextDecoder().decode(header);

      if (signature !== "%PDF-") {
        throw new Error(
          "This file does not appear to be a valid PDF.",
        );
      }

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user || user.id !== userId) {
        throw new Error("Your session expired. Please sign in again.");
      }

      const resumeId = generateUUID();

      const resumePath = `${user.id}/${resumeId}/resume.pdf`;
      const imagePath = `${user.id}/${resumeId}/image.png`;

      // Create the preview image using HammerCV's existing PDF converter.
      setUploadStatus("Preparing your resume preview...");

      const conversion = await convertPdfToImage(file);

      if (conversion.error || !conversion.file) {
        throw new Error(
          conversion.error || "Unable to create the PDF preview.",
        );
      }

      imageUrl = conversion.imageUrl;

      // Upload original PDF.
      setUploadStatus("Uploading your PDF...");

      const { error: pdfError } = await supabase.storage
        .from("resumes")
        .upload(resumePath, file, {
          contentType: "application/pdf",
          upsert: false,
        });

      if (pdfError) throw pdfError;

      uploadedPaths.push(resumePath);

      // Upload preview image.
      setUploadStatus("Uploading your resume preview...");

      const { error: imageError } = await supabase.storage
        .from("resumes")
        .upload(imagePath, conversion.file, {
          contentType: "image/png",
          upsert: false,
        });

      if (imageError) throw imageError;

      uploadedPaths.push(imagePath);

      // Save the resume using the existing database structure.
      // No AI resume analysis is performed here.
      setUploadStatus("Saving your resume...");

      const { data: savedResume, error: insertError } = await supabase
        .from("resumes")
        .insert({
          id: resumeId,
          user_id: user.id,
          company_name: "Cover Letter Upload",
          job_title: file.name,
          job_description: "Resume uploaded for cover letter generation.",
          resume_path: resumePath,
          image_path: imagePath,
        })
        .select("*")
        .single();

      if (insertError) throw insertError;

      // Keep the new resume available in the selector.
      const newResume: ResumeRecord = {
        ...(savedResume as ResumeRecord),
        file_name: file.name,
      };

      setResumes((previous) => [
        newResume,
        ...previous.filter((resume) => resume.id !== resumeId),
      ]);

      // Automatically select the uploaded resume.
      setSelectedResume(resumeId);
      setUploadedResumeName(file.name);

      setSuccess(
        "Your resume has been uploaded and selected successfully.",
      );
    } catch (err) {
      console.error("Cover letter resume upload error:", err);

      // Remove uploaded files if saving the database record failed.
      if (uploadedPaths.length > 0) {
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
          : "Unable to upload your resume. Please try again.",
      );
    } finally {
      if (imageUrl) URL.revokeObjectURL(imageUrl);

      setUploadingResume(false);
      setUploadStatus("");
    }
  };

  const loadHistory = async (showSuccess = true) => {
    if (showSuccess) {
      setError("");
      setSuccess("");
    }

    setRefreshingHistory(true);

    try {
      // Resolve the active session here instead of relying on possibly stale state.
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Please sign in again to refresh your cover letter history.");
      }

      const { data, error: historyError } = await supabase
        .from("cover_letters")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(10);

      if (historyError) throw historyError;

      const updatedHistory = (data ?? []) as CoverLetterRecord[];
      setHistory(updatedHistory);
      setUserId(user.id);

      if (activeHistoryId && !updatedHistory.some((item) => item.id === activeHistoryId)) {
        setActiveHistoryId("");
      }

      if (showSuccess) {
        setSuccess("Your cover letter history has been refreshed.");
      }
    } catch (err) {
      console.error("History refresh error:", err);
      if (showSuccess) {
        setError(err instanceof Error ? err.message : "Unable to refresh cover letter history.");
      }
    } finally {
      setRefreshingHistory(false);
    }
  };

  const loadCredits = async () => {
    if (!userId) return;

    const { data, error: creditError } = await supabase
      .from("user_credits")
      .select("premium_credits_remaining")
      .eq("user_id", userId)
      .maybeSingle();

    if (!creditError && data) {
      setCredits(data.premium_credits_remaining ?? 0);
    }
  };

  const handleGenerate = async () => {
    setError("");
    setSuccess("");

    if (!userId) {
      setError("Please sign in before generating a cover letter.");
      return;
    }

    if (!jobTitle.trim()) {
      setError("Please enter the job title.");
      return;
    }

    if (
      !jobDescription.trim() ||
      jobDescription.trim().length < 30
    ) {
      setError(
        "Please enter a job description of at least 30 characters.",
      );
      return;
    }

    if (credits !== null && credits < 1) {
      setError("You do not have any Premium credits remaining.");
      return;
    }

    setGenerating(true);
    setGenerationPopup("generating");
    setGenerationMessage("Reading the job requirements and preparing a tailored application.");
    setContent("");
    setActiveHistoryId("");

    try {
      const requestId = crypto.randomUUID();

      const { data, error: functionError } =
        await supabase.functions.invoke("generate-cover-letter", {
          body: {
            requestId,
            resumeId: selectedResume || null,
            jobTitle: jobTitle.trim(),
            companyName: companyName.trim(),
            jobDescription: jobDescription.trim(),
            tone,
          },
        });

      if (functionError) {
        console.error("Function invocation error:", functionError);
        throw new Error(
          "Unable to contact the cover letter generator. Check that the Edge Function is deployed.",
        );
      }

      if (!data?.success || !data?.content) {
        throw new Error(
          data?.message ||
            data?.error ||
            "Cover letter generation failed. Please try again.",
        );
      }

      setContent(data.content);
      setActiveHistoryId(data.coverLetterId ?? "");
      setSuccess("Your cover letter has been generated successfully.");
      setGenerationPopup("success");
      setGenerationMessage("Your cover letter is ready. You can now review, edit, copy, or download it.");

      if (typeof data.remaining === "number") {
        setCredits(data.remaining);
      } else {
        setCredits((previous) =>
          previous === null ? null : Math.max(0, previous - 1),
        );
      }

      await loadHistory(false);
    } catch (err) {
      console.error("Cover letter generation error:", err);

      const failureMessage = err instanceof Error
        ? err.message
        : "Something went wrong. Please try again.";
      setError(failureMessage);
      setGenerationPopup("failed");
      setGenerationMessage(failureMessage);

      await loadCredits();
    } finally {
      setGenerating(false);
    }
  };

  const openHistory = (item: CoverLetterRecord) => {
    if (!item.content?.trim()) {
      setError("This saved cover letter has no content to display.");
      return;
    }

    setContent(item.content);
    setJobTitle(item.job_title || "");
    setCompanyName(item.company_name || "");
    setTone(
      (tones.some((itemTone) => itemTone.value === item.tone)
        ? item.tone
        : "professional") as Tone,
    );
    setActiveHistoryId(item.id);
    setCopySuccess(false);
    setError("");
    setSuccess("Previous cover letter loaded. You can edit or download it below.");

    // The history list is below the editor, so bring the preview into view.
    window.requestAnimationFrame(() => {
      previewRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const handleCopy = async () => {
    if (!content) return;

    try {
      await navigator.clipboard.writeText(content);
      setCopySuccess(true);

      window.setTimeout(() => {
        setCopySuccess(false);
      }, 2000);
    } catch {
      setError("Unable to copy. Please select and copy the text manually.");
    }
  };

  const handleDownloadText = () => {
    if (!content) return;

    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${safeFileName(jobTitle)}.txt`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const handleDownloadDocx = async () => {
    if (!content) return;

    try {
      const paragraphs = content
        .split(/\n+/)
        .filter((paragraph) => paragraph.trim())
        .map(
          (paragraph) =>
            new Paragraph({
              children: [
                new TextRun({
                  text: paragraph.trim(),
                  size: 23,
                  font: "Arial",
                }),
              ],
              spacing: {
                after: 220,
                line: 340,
              },
            }),
        );

      const docxDocument = new Document({
        sections: [
          {
            children: [
              new Paragraph({
                text: "Cover Letter",
                heading: HeadingLevel.TITLE,
                spacing: { after: 400 },
              }),
              ...paragraphs,
            ],
          },
        ],
      });

      const blob = await Packer.toBlob(docxDocument);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${safeFileName(jobTitle)}.docx`;
      link.click();

      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("DOCX download error:", err);
      setError("Unable to create the DOCX file.");
    }
  };

  const handleDownloadPdf = () => {
    if (!content.trim()) return;

    try {
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 18;
      const usableWidth = pageWidth - margin * 2;
      const lineHeight = 6.2;
      let y = margin;

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(17);
      pdf.setTextColor(91, 33, 182);
      pdf.text("Cover Letter", margin, y);
      y += 9;

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      pdf.setTextColor(100, 100, 100);
      const heading = [jobTitle.trim(), companyName.trim()].filter(Boolean).join(" | ");
      if (heading) {
        const headingLines = pdf.splitTextToSize(heading, usableWidth);
        pdf.text(headingLines, margin, y);
        y += headingLines.length * 5 + 5;
      } else {
        y += 2;
      }

      pdf.setDrawColor(220, 220, 230);
      pdf.line(margin, y, pageWidth - margin, y);
      y += 9;

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10.5);
      pdf.setTextColor(35, 35, 45);

      const paragraphs = content.replace(/\r/g, "").split(/\n/);
      for (const paragraph of paragraphs) {
        if (!paragraph.trim()) {
          y += 3;
          continue;
        }
        const lines = pdf.splitTextToSize(paragraph, usableWidth);
        for (const line of lines) {
          if (y + lineHeight > pageHeight - margin) {
            pdf.addPage();
            y = margin;
          }
          pdf.text(line, margin, y);
          y += lineHeight;
        }
        y += 2;
      }

      pdf.save(`${safeFileName(jobTitle)}.pdf`);
    } catch (err) {
      console.error("PDF download error:", err);
      setError("Unable to create the PDF file. Please try Print and choose Save as PDF.");
    }
  };

  const handlePrint = () => {
    if (!content) return;
    window.print();
  };

  const handleNewLetter = () => {
    setContent("");
    setActiveHistoryId("");
    setJobTitle("");
    setCompanyName("");
    setJobDescription("");
    setSelectedResume("");
    setUploadedResumeName("");
    setTone("professional");
    setError("");
    setSuccess("");
  };

  const handleHeroMouseMove = (
    event: MouseEvent<HTMLDivElement>,
  ) => {
    const rect = event.currentTarget.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    setTilt({
      x: (0.5 - y) * 12,
      y: (x - 0.5) * 16,
    });
  };

  const handleHeroMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-900 dark:bg-[#09090f] dark:text-white">
      <style>{`
        @keyframes cl-float {
          0%, 100% { transform: translateY(0px) rotate(-3deg); }
          50% { transform: translateY(-14px) rotate(2deg); }
        }

        @keyframes cl-float-small {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-9px); }
        }

        @keyframes cl-pulse {
          0%, 100% { opacity: .35; transform: scale(.95); }
          50% { opacity: .75; transform: scale(1.08); }
        }

        @keyframes cl-shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }

        @keyframes cl-orbit {
          from { transform: rotate(0deg) translateX(12px) rotate(0deg); }
          to { transform: rotate(360deg) translateX(12px) rotate(-360deg); }
        }

        @keyframes cl-modal-in {
          from { opacity: 0; transform: translateY(18px) scale(.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes cl-spin { to { transform: rotate(360deg); } }
        @keyframes cl-success-pop {
          0% { transform: scale(.45); opacity: 0; }
          70% { transform: scale(1.12); opacity: 1; }
          100% { transform: scale(1); }
        }
        .cl-modal-in { animation: cl-modal-in .28s cubic-bezier(.2,.8,.2,1) both; }
        .cl-modal-spinner { animation: cl-spin 1s linear infinite; }
        .cl-success-pop { animation: cl-success-pop .45s cubic-bezier(.2,.8,.2,1) both; }

        .cl-float { animation: cl-float 5s ease-in-out infinite; }
        .cl-float-small { animation: cl-float-small 4s ease-in-out infinite; }
        .cl-pulse { animation: cl-pulse 4s ease-in-out infinite; }
        .cl-orbit { animation: cl-orbit 12s linear infinite; }

        .cl-glass {
          background: rgba(255,255,255,.78);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
        }

        .dark .cl-glass { background: rgba(20,20,34,.76); }

        .cl-gradient-text {
          background: linear-gradient(100deg,#8b5cf6 0%,#d946ef 48%,#ec4899 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .cl-grid {
          background-image: radial-gradient(rgba(139,92,246,.22) 1px, transparent 1px);
          background-size: 22px 22px;
        }

        .cl-shimmer {
          background: linear-gradient(90deg, transparent, rgba(255,255,255,.35), transparent);
          background-size: 200% 100%;
          animation: cl-shimmer 3s linear infinite;
        }

        @media print {
          body * { visibility: hidden !important; }
          #cover-letter-print,
          #cover-letter-print * { visibility: visible !important; }
          #cover-letter-print {
            position: absolute !important;
            inset: 0 !important;
            width: 100% !important;
            padding: 40px !important;
            color: #111 !important;
            background: white !important;
            box-shadow: none !important;
            border: none !important;
          }
          .no-print { display: none !important; }
        }

        @media (prefers-reduced-motion: reduce) {
          .cl-float,
          .cl-float-small,
          .cl-pulse,
          .cl-orbit,
          .cl-shimmer,
          .cl-modal-in,
          .cl-modal-spinner,
          .cl-success-pop {
            animation: none !important;
          }
        }
      `}</style>

      <div className="no-print">
        <Navbar />
      </div>

      {/* FULL-WIDTH PAGE CONTENT */}
      <main className="w-full px-4 pb-20 pt-8 sm:px-6 lg:px-10 2xl:px-14">

        {/* HERO */}
        <section className="relative mb-10 w-full overflow-hidden rounded-4xl border border-violet-200/60 bg-linear-to-br from-violet-100 via-white to-fuchsia-100 px-6 py-9 shadow-[0_25px_80px_-35px_rgba(139,92,246,0.35)] dark:border-white/10 dark:from-[#21153c] dark:via-[#171326] dark:to-[#30152f] sm:px-10 lg:px-12 lg:py-12">
          <div className="cl-grid pointer-events-none absolute inset-0 opacity-40" />
          <div className="cl-pulse pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-fuchsia-400/30 blur-3xl" />
          <div className="cl-pulse pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />

          <div className="relative grid items-center gap-10 lg:grid-cols-[1.15fr_.85fr]">
            <div className="relative z-10">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-300/60 bg-white/70 px-4 py-2 text-xs font-bold uppercase tracking-[.18em] text-violet-700 shadow-sm dark:border-violet-400/20 dark:bg-white/5 dark:text-violet-200">
                <span className="h-2 w-2 rounded-full bg-fuchsia-500 shadow-[0_0_12px_rgba(217,70,239,.9)]" />
                AI-powered career writing
              </div>

              <h1 className="max-w-3xl text-4xl font-black leading-[1.08] tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-6xl">
                Your next opportunity
                <br />
                deserves a{" "}
                <span className="cl-gradient-text">
                  great first letter.
                </span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg">
                Turn any job opportunity into a compelling cover letter.
                Add your job details to generate a professional application,
                or select or upload your resume for a more personalized result.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#letter-workspace"
                  className="group inline-flex items-center gap-2 rounded-2xl bg-linear-to-r from-violet-600 to-fuchsia-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-500/25 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-fuchsia-500/30"
                >
                  Create my cover letter
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </a>

                <div className="flex items-center gap-2 rounded-2xl border border-violet-200/70 bg-white/60 px-4 py-3 text-sm font-semibold text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
                  <span className="text-amber-500">✦</span>
                  Flexible AI writing
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span><span className="mr-2 text-emerald-500">✓</span>Resume optional</span>
                <span><span className="mr-2 text-emerald-500">✓</span>Tailored to each job</span>
                <span><span className="mr-2 text-emerald-500">✓</span>Ready to download</span>
              </div>
            </div>

            {/* 3D HERO ILLUSTRATION */}
            <div
              className="relative mx-auto flex h-72.5 w-full max-w-125 items-center justify-center sm:h-87.5"
              onMouseMove={handleHeroMouseMove}
              onMouseLeave={handleHeroMouseLeave}
              style={{ perspective: "1000px" }}
            >
              <div className="cl-pulse absolute h-64 w-64 rounded-full bg-violet-500/25 blur-3xl" />
              <div className="cl-orbit absolute left-[15%] top-[15%] h-5 w-5 rounded-full bg-fuchsia-400 shadow-[0_0_25px_rgba(217,70,239,.9)]" />

              <div className="cl-float-small absolute right-[10%] top-[15%] rounded-2xl border border-white/70 bg-white/80 p-3 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-white/10">
                <span className="text-xl">✦</span>
              </div>

              <div className="cl-float-small absolute bottom-[12%] left-[8%] rounded-2xl border border-white/70 bg-white/80 px-4 py-3 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-white/10">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-500">✓</span>
                  <span className="text-xs font-bold text-slate-700 dark:text-white">Ready to impress</span>
                </div>
              </div>

              <div
                className="relative z-10 w-57.5 rounded-[25px] border border-white/80 bg-white/90 p-5 shadow-[0_35px_80px_-25px_rgba(75,35,130,.55)] backdrop-blur-xl transition-transform duration-200 ease-out dark:border-white/20 dark:bg-[#211a35]/90 sm:w-65"
                style={{
                  transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) rotateZ(-5deg)`,
                  transformStyle: "preserve-3d",
                }}
              >
                <div className="absolute -right-3 -top-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-violet-500 to-fuchsia-500 text-xl text-white shadow-lg shadow-violet-500/40">✧</div>

                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-violet-600 to-fuchsia-600 text-lg text-white">H</div>
                  <div>
                    <div className="text-xs font-black tracking-wide text-slate-800 dark:text-white">HAMMERCV</div>
                    <div className="text-[9px] font-medium tracking-[.18em] text-slate-400">YOUR CAREER STORY</div>
                  </div>
                </div>

                <div className="mb-5 h-2 w-24 rounded-full bg-violet-200" />
                <div className="mb-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10" />
                <div className="mb-2 h-1.5 w-[90%] rounded-full bg-slate-200 dark:bg-white/10" />
                <div className="mb-5 h-1.5 w-[75%] rounded-full bg-slate-200 dark:bg-white/10" />

                <div className="mb-3 flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-fuchsia-100 dark:bg-fuchsia-400/20" />
                  <div className="h-2 w-28 rounded-full bg-fuchsia-200 dark:bg-fuchsia-400/30" />
                </div>

                <div className="mb-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10" />
                <div className="mb-2 h-1.5 w-[92%] rounded-full bg-slate-200 dark:bg-white/10" />
                <div className="mb-2 h-1.5 w-[82%] rounded-full bg-slate-200 dark:bg-white/10" />
                <div className="mb-5 h-1.5 w-[67%] rounded-full bg-slate-200 dark:bg-white/10" />

                <div className="rounded-xl bg-linear-to-r from-violet-600 to-fuchsia-600 p-3 text-center text-[10px] font-bold tracking-wide text-white shadow-lg shadow-violet-500/20">
                  YOUR NEXT CHAPTER STARTS HERE
                </div>
                <div className="cl-shimmer pointer-events-none absolute inset-0 rounded-[25px]" />
              </div>

              <div className="cl-float absolute bottom-[17%] right-[6%] rounded-2xl border border-white/70 bg-white/90 p-3 shadow-xl dark:border-white/10 dark:bg-[#251b3c]">
                <div className="flex items-center gap-2">
                  <span className="text-lg text-amber-500">★</span>
                  <div>
                    <div className="text-[10px] font-black text-slate-800 dark:text-white">Personalized</div>
                    <div className="text-[9px] text-slate-500 dark:text-slate-400">AI writing</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BENEFITS */}
        <section className="mb-9 grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: "✦",
              title: "Flexible personalization",
              description: "Use a saved resume, upload a PDF, or generate without one.",
              color: "text-violet-600 bg-violet-100 dark:bg-violet-400/10",
            },
            {
              icon: "◎",
              title: "Job-specific",
              description: "Connects your application to the job description.",
              color: "text-fuchsia-600 bg-fuchsia-100 dark:bg-fuchsia-400/10",
            },
            {
              icon: "↗",
              title: "Application-ready",
              description: "Copy, print, or download your letter.",
              color: "text-emerald-600 bg-emerald-100 dark:bg-emerald-400/10",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-[#141421]"
            >
              <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl text-xl ${item.color}`}>
                {item.icon}
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white">{item.title}</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{item.description}</p>
            </div>
          ))}
        </section>

        {/* WORKSPACE */}
        <section id="letter-workspace" className="w-full scroll-mt-8">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-violet-600 dark:text-violet-400">
                Your writing studio
              </div>
              <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                Create your cover letter
              </h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Add your job details and let HammerCV do the writing.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-violet-200 bg-white px-4 py-3 shadow-sm dark:border-violet-400/20 dark:bg-[#171525]">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-amber-400 to-orange-500 text-lg text-white shadow-lg shadow-orange-500/20">✦</div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Premium credits</div>
                <div className="text-lg font-black text-slate-900 dark:text-white">
                  {credits === null ? "—" : credits}
                  <span className="ml-1 text-xs font-medium text-slate-400">available</span>
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-300" role="alert">
              <span className="text-lg">!</span>
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300">
              <span className="text-lg">✓</span>
              <span>{success}</span>
            </div>
          )}

<div className="grid w-full items-stretch gap-6 xl:grid-cols-2">
            {/* FORM PANEL */}
<div className="flex h-full min-w-0 flex-col rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_15px_50px_-30px_rgba(15,23,42,.25)] dark:border-white/10 dark:bg-[#141421] sm:p-7 lg:p-8">
              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-violet-600 to-fuchsia-600 text-xl text-white shadow-lg shadow-violet-500/20">✎</div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">Application details</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Tell us about the opportunity.</p>
                </div>
              </div>

              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((item) => (
                    <div key={item} className="h-12 animate-pulse rounded-xl bg-slate-100 dark:bg-white/5" />
                  ))}
                </div>
              ) : (
                <div className="space-y-6">

                  {/* RESUME OPTIONS */}
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-200">
                      Your resume
                      <span className="ml-2 text-xs font-normal text-slate-400">Optional</span>
                    </label>

                    <div className="space-y-3">
                      {/* SAVED RESUME SELECTOR */}
                      <div className="relative">
                        <select
                          value={selectedResume}
                          onChange={(event) => {
                            setSelectedResume(event.target.value);
                            setUploadedResumeName("");
                          }}
                          disabled={uploadingResume || generating}
                          className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-11 text-sm font-medium text-slate-800 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 disabled:opacity-60 dark:border-white/10 dark:bg-[#1d1d2b] dark:text-white"
                        >
                          <option value="">Generate without a resume</option>

                          {resumes.map((resume) => (
                            <option key={resume.id} value={resume.id}>
                              {displayResumeName(resume)}
                            </option>
                          ))}
                        </select>
                        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">▾</span>
                      </div>

                      {/* UPLOAD FROM COMPUTER */}
                      <div className="rounded-2xl border border-dashed border-violet-300 bg-violet-50/70 p-4 dark:border-violet-400/30 dark:bg-violet-400/5">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".pdf,application/pdf"
                          onChange={handleResumeUpload}
                          disabled={uploadingResume || generating}
                          className="hidden"
                        />

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl text-violet-600 shadow-sm dark:bg-white/10 dark:text-violet-300">
                              ↑
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-800 dark:text-white">
                                Upload from computer
                              </p>
                              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                PDF format · Maximum 10 MB
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploadingResume || generating}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-fuchsia-600 px-5 py-3 text-xs font-bold text-white shadow-md shadow-violet-500/20 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {uploadingResume ? (
                              <>
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                Uploading...
                              </>
                            ) : (
                              <>Choose PDF <span>→</span></>
                            )}
                          </button>
                        </div>

                        {uploadingResume && (
                          <div className="mt-4 rounded-xl bg-white/80 p-3 dark:bg-white/5">
                            <div className="flex items-center gap-2 text-xs font-semibold text-violet-700 dark:text-violet-300">
                              <span className="h-2 w-2 animate-pulse rounded-full bg-violet-500" />
                              {uploadStatus}
                            </div>
                          </div>
                        )}

                        {uploadedResumeName && selectedResume && (
                          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300">
                            <span className="text-base">✓</span>
                            <span className="min-w-0 flex-1 break-all font-semibold">
                              {uploadedResumeName}
                            </span>
                            <span className="shrink-0 font-bold">Selected</span>
                          </div>
                        )}
                      </div>

                      {selectedResumeData && !uploadedResumeName && (
                        <p className="text-xs text-emerald-600 dark:text-emerald-400">
                          ✓ {displayResumeName(selectedResumeData)} selected
                        </p>
                      )}

                      <p className="text-[11px] leading-5 text-slate-400">
                        You can use a saved resume, upload a new PDF, or continue without a resume.
                        Uploading a PDF does not use an AI resume-analysis credit.
                      </p>
                    </div>
                  </div>

                  {/* JOB TITLE */}
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-200">
                      Job title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={jobTitle}
                      onChange={(event) => setJobTitle(event.target.value)}
                      placeholder="e.g. Frontend Developer"
                      maxLength={200}
                      disabled={generating || uploadingResume}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:border-white/10 dark:bg-[#1d1d2b] dark:text-white"
                    />
                  </div>

                  {/* COMPANY */}
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-200">
                      Company name
                      <span className="ml-2 text-xs font-normal text-slate-400">Optional</span>
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(event) => setCompanyName(event.target.value)}
                      placeholder="e.g. Google, Microsoft, Amazon"
                      maxLength={200}
                      disabled={generating || uploadingResume}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:border-white/10 dark:bg-[#1d1d2b] dark:text-white"
                    />
                  </div>

                  {/* JOB DESCRIPTION */}
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-200">
                        Job description <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[11px] text-slate-400">{jobDescription.length.toLocaleString()}/20,000</span>
                    </div>

                    <textarea
                      value={jobDescription}
                      onChange={(event) => setJobDescription(event.target.value)}
                      placeholder="Paste the job description here. Include responsibilities, required skills, qualifications, and experience..."
                      rows={7}
                      maxLength={20000}
                      disabled={generating || uploadingResume}
                      className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:border-white/10 dark:bg-[#1d1d2b] dark:text-white"
                    />

                    <p className="mt-2 text-xs text-slate-400">
                      Minimum 30 characters. More job details help create a more relevant letter.
                    </p>
                  </div>

                  {/* TONE */}
                  <div>
                    <label className="mb-3 block text-sm font-bold text-slate-700 dark:text-slate-200">
                      Choose your writing tone
                    </label>

                    <div className="grid gap-2 sm:grid-cols-3">
                      {tones.map((item) => {
                        const active = tone === item.value;

                        return (
                          <button
                            key={item.value}
                            type="button"
                            onClick={() => setTone(item.value)}
                            disabled={generating || uploadingResume}
                            className={`rounded-xl border p-3 text-left transition duration-200 hover:-translate-y-0.5 ${
                              active
                                ? "border-violet-500 bg-violet-50 shadow-md shadow-violet-500/10 dark:border-violet-400 dark:bg-violet-400/10"
                                : "border-slate-200 bg-slate-50 hover:border-violet-300 dark:border-white/10 dark:bg-[#1d1d2b]"
                            }`}
                          >
                            <div className={`mb-2 text-lg ${active ? "text-violet-600 dark:text-violet-300" : "text-slate-400"}`}>
                              {item.icon}
                            </div>
                            <div className={`text-xs font-bold ${active ? "text-violet-700 dark:text-violet-200" : "text-slate-700 dark:text-slate-200"}`}>
                              {item.label}
                            </div>
                            <div className="mt-1 text-[10px] text-slate-400">{item.description}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* GENERATE */}
                  <button
                    type="button"
                    onClick={handleGenerate}
                    disabled={generating || loading || uploadingResume || credits === 0}
                    className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-linear-to-r from-violet-600 via-purple-600 to-fuchsia-600 px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-violet-500/25 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-fuchsia-500/25 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                  >
                    <span className="cl-shimmer absolute inset-0" />
                    <span className="relative text-lg">{generating ? "◌" : "✦"}</span>
                    <span className="relative">
                      {generating ? "Creating your cover letter..." : "Generate cover letter"}
                    </span>
                    {!generating && <span className="relative transition-transform group-hover:translate-x-1">→</span>}
                  </button>

                  <p className="text-center text-[11px] text-slate-400">
                    Uses 1 Premium credit per successful generation. Failed generations are refunded by the server.
                  </p>

                  {generating && (
                    <div className="rounded-xl bg-violet-50 p-4 dark:bg-violet-400/10">
                      <div className="mb-2 flex items-center justify-between text-xs font-semibold text-violet-700 dark:text-violet-300">
                        <span>Writing your application letter</span>
                        <span>AI working</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-violet-200 dark:bg-white/10">
                        <div className="h-full w-1/2 animate-pulse rounded-full bg-linear-to-r from-violet-500 to-fuchsia-500" />
                      </div>
                      <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                        {selectedResume
                          ? "Analyzing your resume and matching your experience with the job requirements..."
                          : "Analyzing the job requirements and preparing your cover letter..."}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* PREVIEW PANEL */}
            <div ref={previewRef} className="flex h-full min-w-0 flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_15px_50px_-30px_rgba(15,23,42,.25)] dark:border-white/10 dark:bg-[#141421] scroll-mt-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 dark:border-white/10 sm:px-7">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-100 text-fuchsia-600 dark:bg-fuchsia-400/10 dark:text-fuchsia-300">▤</div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">Letter preview</h3>
                    <p className="text-[11px] text-slate-400">Your generated document</p>
                  </div>
                </div>

                {content && (
                  <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
                    ✓ Generated
                  </span>
                )}
              </div>

              <div className="bg-slate-100/80 p-4 dark:bg-[#10101a] sm:p-6">
                <div
                  id="cover-letter-print"
                  className="min-h-142.5 rounded-xl border border-slate-200 bg-white p-6 text-slate-800 shadow-sm sm:p-9"
                >
                  {content ? (
                    <>
                      <div className="mb-7 border-b border-slate-200 pb-5">
                        <div className="text-[10px] font-bold uppercase tracking-[.2em] text-violet-600">Cover Letter</div>
                        <h2 className="mt-2 text-xl font-bold text-slate-900">{jobTitle || "Job Application"}</h2>
                        {companyName && <p className="mt-1 text-sm text-slate-500">{companyName}</p>}
                      </div>

                      <textarea
                        aria-label="Edit generated cover letter"
                        value={content}
                        onChange={(event) => setContent(event.target.value)}
                        className="min-h-107.5 w-full resize-y border-0 bg-transparent p-0 text-[13px] leading-[1.9] text-slate-700 outline-none focus:ring-0"
                      />

                      <p className="mt-5 border-t border-slate-100 pt-4 text-[9px] text-slate-400">Generated with HammerCV</p>
                    </>
                  ) : (
                    <div className="flex min-h-130 flex-col items-center justify-center px-5 text-center">
                      <div className="relative mb-7">
                        <div className="cl-pulse absolute inset-0 rounded-full bg-violet-300/60 blur-2xl" />
                        <div className="cl-float relative flex h-24 w-24 items-center justify-center rounded-[28px] bg-linear-to-br from-violet-500 to-fuchsia-500 text-4xl text-white shadow-2xl shadow-violet-500/30">✧</div>
                      </div>
                      <h3 className="text-lg font-bold text-slate-800">Your cover letter will appear here</h3>
                      <p className="mt-2 max-w-xs text-sm leading-6 text-slate-400">
                        Complete the application details and generate your cover letter. You can edit the result here.
                      </p>
                      <div className="mt-7 flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-4 py-2 text-[11px] font-semibold text-violet-600">
                        <span>✦</span> Ready when you are
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* DOWNLOAD ACTIONS */}
              <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 p-4 dark:border-white/10 sm:px-6">
                <button type="button" disabled={!content} onClick={handleCopy} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-violet-300 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5">
                  {copySuccess ? "✓ Copied" : "▣ Copy"}
                </button>

                <button type="button" disabled={!content} onClick={handleDownloadDocx} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-violet-300 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5">
                  ↓ DOCX
                </button>

                <button type="button" disabled={!content} onClick={handleDownloadPdf} className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-xs font-bold text-violet-700 transition duration-200 hover:-translate-y-0.5 hover:border-violet-400 hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-violet-400/20 dark:bg-violet-400/10 dark:text-violet-200 dark:hover:bg-violet-400/20">
                  ↓ PDF
                </button>

                <button type="button" disabled={!content} onClick={handlePrint} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 transition duration-200 hover:-translate-y-0.5 hover:border-violet-300 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5">
                  ↗ Print
                </button>

                <button type="button" disabled={!content} onClick={handleDownloadText} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-violet-300 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5">
                  ↓ TXT
                </button>

                <button type="button" disabled={!content} onClick={handleNewLetter} className="ml-auto rounded-xl bg-violet-50 px-4 py-2.5 text-xs font-bold text-violet-700 transition hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-violet-400/10 dark:text-violet-300 dark:hover:bg-violet-400/20">
                  + New letter
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* HISTORY */}
        <section className="mt-12 w-full">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-violet-600 dark:text-violet-400">Your saved work</div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">Recent cover letters</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Revisit your previously generated applications.</p>
            </div>

            <button
              type="button"
              onClick={() => void loadHistory()}
              disabled={refreshingHistory || loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 transition duration-200 hover:-translate-y-0.5 hover:border-violet-300 hover:text-violet-600 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-[#141421] dark:text-slate-300"
            >
              <span className={refreshingHistory ? "animate-spin" : ""}>↻</span>
              {refreshingHistory ? "Refreshing..." : "Refresh history"}
            </button>
          </div>

          {history.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openHistory(item)}
                  className={`group rounded-2xl border p-5 text-left transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
                    activeHistoryId === item.id
                      ? "border-violet-400 bg-violet-50 shadow-md shadow-violet-500/10 dark:border-violet-400/40 dark:bg-violet-400/10"
                      : "border-slate-200 bg-white hover:border-violet-300 dark:border-white/10 dark:bg-[#141421]"
                  }`}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-violet-500 to-fuchsia-500 text-lg text-white shadow-md shadow-violet-500/20">▤</div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">{item.status || "Saved"}</span>
                  </div>

                  <h3 className="font-bold text-slate-900 dark:text-white">{item.job_title || "Untitled position"}</h3>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{item.company_name || "Company not specified"}</p>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-400 dark:border-white/10">
                    <span>{formatDate(item.created_at)}</span>
                    <span className="font-bold text-violet-600 transition group-hover:translate-x-1 dark:text-violet-300">Open letter →</span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center dark:border-white/10 dark:bg-[#141421]">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-2xl text-violet-500 dark:bg-violet-400/10">▤</div>
              <h3 className="font-bold text-slate-800 dark:text-white">No cover letters yet</h3>
              <p className="mt-1 text-sm text-slate-400">Your generated cover letters will appear here.</p>
            </div>
          )}
        </section>

        {/* FOOTER NOTE */}
        <div className="mt-12 w-full rounded-2xl border border-violet-200/70 bg-linear-to-r from-violet-50 to-fuchsia-50 p-5 dark:border-violet-400/10 dark:from-violet-400/5 dark:to-fuchsia-400/5">
          <div className="flex items-start gap-3">
            <span className="text-xl text-violet-600 dark:text-violet-300">✦</span>
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Make every application count.</h3>
              <p className="mt-1 text-xs leading-6 text-slate-500 dark:text-slate-400">
                HammerCV uses your job details and, if selected, your resume to create a tailored draft.
                Without a resume, the generator focuses on the job requirements and avoids inventing
                candidate qualifications or work experience. Always review your letter before submitting
                your application.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* CENTERED GENERATION STATUS POPUP */}
      {generationPopup && (
        <div
          className="no-print fixed inset-0 z-100 flex items-center justify-center bg-slate-950/65 px-4 py-6 backdrop-blur-md"
          role="presentation"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="generation-popup-title"
            aria-describedby="generation-popup-description"
            className="cl-modal-in relative w-full max-w-md overflow-hidden rounded-[30px] border border-white/60 bg-white p-7 text-center shadow-[0_30px_100px_-25px_rgba(0,0,0,.55)] dark:border-white/10 dark:bg-[#171525] sm:p-9"
          >
            <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-fuchsia-400/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-48 w-48 rounded-full bg-violet-500/20 blur-3xl" />

            <div className="relative">
              {generationPopup === "generating" && (
                <>
                  <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center">
                    <div className="absolute inset-0 rounded-full border-4 border-violet-100 dark:border-violet-400/10" />
                    <div className="cl-modal-spinner absolute inset-0 rounded-full border-4 border-transparent border-t-violet-600 border-r-fuchsia-500" />
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br from-violet-600 to-fuchsia-600 text-3xl text-white shadow-xl shadow-violet-500/30">✦</div>
                    <span className="absolute -right-1 top-1 h-4 w-4 rounded-full border-2 border-white bg-fuchsia-500 dark:border-[#171525]" />
                  </div>
                  <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-violet-50 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[.18em] text-violet-700 dark:bg-violet-400/10 dark:text-violet-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-500" /> AI in progress
                  </div>
                  <h2 id="generation-popup-title" className="mt-2 text-2xl font-black tracking-tight text-slate-900 dark:text-white">Crafting your cover letter</h2>
                  <p id="generation-popup-description" className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
                    {selectedResume ? "We're matching your resume with the role and its requirements." : "We're analyzing the role and writing a tailored application for you."}
                  </p>
                  <div className="mx-auto mt-7 max-w-xs">
                    <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <span>Generating your document</span><span className="text-violet-600 dark:text-violet-300">Please wait</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                      <div className="h-full w-2/5 animate-pulse rounded-full bg-linear-to-r from-violet-600 via-purple-500 to-fuchsia-500" />
                    </div>
                  </div>
                  <p className="mt-5 text-[11px] text-slate-400">{generationMessage}</p>
                  <p className="mt-2 text-[10px] font-medium text-slate-400">Please keep this window open while HammerCV works.</p>
                </>
              )}

              {generationPopup === "success" && (
                <>
                  <div className="cl-success-pop mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-[30px] bg-emerald-100 text-5xl text-emerald-600 shadow-lg shadow-emerald-500/10 dark:bg-emerald-400/10 dark:text-emerald-300">✓</div>
                  <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[.18em] text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">Generation complete</div>
                  <h2 id="generation-popup-title" className="mt-2 text-2xl font-black tracking-tight text-slate-900 dark:text-white">Your cover letter is ready!</h2>
                  <p id="generation-popup-description" className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">{generationMessage}</p>
                  <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:justify-center">
                    <button type="button" onClick={() => { setGenerationPopup(null); window.requestAnimationFrame(() => previewRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })); }} className="rounded-xl bg-linear-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/25 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl">View my cover letter →</button>
                    <button type="button" onClick={() => setGenerationPopup(null)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5">Close</button>
                  </div>
                </>
              )}

              {generationPopup === "failed" && (
                <>
                  <div className="cl-success-pop mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-[30px] bg-rose-100 text-5xl text-rose-600 shadow-lg shadow-rose-500/10 dark:bg-rose-400/10 dark:text-rose-300">!</div>
                  <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-rose-50 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[.18em] text-rose-700 dark:bg-rose-400/10 dark:text-rose-300">Generation failed</div>
                  <h2 id="generation-popup-title" className="mt-2 text-2xl font-black tracking-tight text-slate-900 dark:text-white">We couldn't create your letter</h2>
                  <p id="generation-popup-description" className="mx-auto mt-3 max-w-sm wrap-break-words text-sm leading-6 text-slate-500 dark:text-slate-400">{generationMessage || "Something went wrong. Please try again."}</p>
                  <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:justify-center">
                    <button type="button" onClick={() => { setGenerationPopup(null); void handleGenerate(); }} disabled={generating} className="rounded-xl bg-linear-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/25 transition duration-200 hover:-translate-y-0.5 disabled:opacity-50">↻ Try again</button>
                    <button type="button" onClick={() => setGenerationPopup(null)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5">Close</button>
                  </div>
                  <p className="mt-4 text-[10px] text-slate-400">Your available credits are refreshed after a failed attempt.</p>
                </>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
