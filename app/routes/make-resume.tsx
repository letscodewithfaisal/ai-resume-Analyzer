
import { useRef, useState } from "react";
import type { Route } from "./+types/make-resume";
import Navbar from "~/components/Navbar";
import { supabase } from "~/lib/supabase";

type Education = {
  degree: string;
  institution: string;
  year: string;
  details: string;
};

type Experience = {
  role: string;
  company: string;
  duration: string;
  details: string;
};

type Project = {
  name: string;
  technologies: string;
  details: string;
};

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
  education: Education[];
  experience: Experience[];
  projects: Project[];
};

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Free Resume Builder | HammerCV" },
    {
      name: "description",
      content: "Create a professional resume for free with HammerCV.",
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
    "Motivated developer with a passion for building responsive and user-friendly web applications.",
  skills: "HTML, CSS, JavaScript, React, TypeScript, Tailwind CSS",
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
      role: "Frontend Developer Intern",
      company: "Company Name",
      duration: "2025 - Present",
      details:
        "Built responsive user interfaces and collaborated with developers to improve application experiences.",
    },
  ],
  projects: [
    {
      name: "Portfolio Website",
      technologies: "React, TypeScript, Tailwind CSS",
      details:
        "Developed a responsive portfolio website to showcase projects and technical skills.",
    },
  ],
};

const templates = [
  {
    id: "classic",
    name: "Classic",
    description: "Traditional and professional",
  },
  {
    id: "modern",
    name: "Modern",
    description: "Clean with a strong header",
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Simple and elegant",
  },
] as const;

type TemplateId = (typeof templates)[number]["id"];

export default function MakeResume() {
  const [data, setData] = useState<ResumeData>(initialData);
  const [template, setTemplate] = useState<TemplateId>("classic");

  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadUsed, setDownloadUsed] = useState(false);
  const [hasNoCredits, setHasNoCredits] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState("");

  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState(false);

  // Prevent multiple requests before React updates the button state.
  const downloadLock = useRef(false);

  const updateField = (field: keyof ResumeData, value: string) => {
    setData((previous) => ({ ...previous, [field]: value }));
  };

  const updateItem = (
    section: "education" | "experience" | "projects",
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

  const addItem = (section: "education" | "experience" | "projects") => {
    setData((previous) => ({
      ...previous,
      [section]: [
        ...previous[section],
        section === "education"
          ? { degree: "", institution: "", year: "", details: "" }
          : section === "experience"
            ? { role: "", company: "", duration: "", details: "" }
            : { name: "", technologies: "", details: "" },
      ],
    }));
  };

  const removeItem = (
    section: "education" | "experience" | "projects",
    index: number,
  ) => {
    setData((previous) => ({
      ...previous,
      [section]: previous[section].filter((_, i) => i !== index),
    }));
  };

  // Authentication + server-side credit check + PDF download.
  const handleDownload = async () => {
    if (downloadLock.current || downloadUsed) return;

    // If the user already has no credits, reopen the Premium popup.
    if (hasNoCredits) {
      setShowUpgradeModal(true);
      return;
    }

    downloadLock.current = true;
    setIsDownloading(true);
    setDownloadMessage("");

    try {
      // 1. Check whether the user is logged in.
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

      // 2. Consume one resume-creation credit atomically.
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

      // 3. Stop if the user has no credits left.
      if (!creditResult?.success) {
        setHasNoCredits(true);
        setShowUpgradeModal(true);
        setDownloadMessage(
          "You have used your free resume creation credit.",
        );
        return;
      }

      // 4. Credit successfully consumed.
      setDownloadUsed(true);

      setDownloadMessage(
        "Your free resume creation credit has been used. Your PDF is ready to download.",
      );

      // 5. Open the browser's PDF/print dialog.
      window.print();
    } catch (error) {
      console.error("Resume download error:", error);

      setDownloadMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );

      // Allow retry if the credit request itself failed.
      downloadLock.current = false;
    } finally {
      setIsDownloading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-(--border) bg-(--surface) px-4 py-3 text-sm text-(--text) outline-none transition focus:border-(--primary) focus:ring-2 focus:ring-(--primary)/15";

  const labelClass = "mb-2 block text-sm font-semibold text-(--text)";

  return (
    <main className="min-h-screen bg-(--bg)">
      <Navbar />

      <section className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-(--primary)">
              FREE RESUME BUILDER
            </p>

            <h1 className="text-3xl font-bold text-(--text) md:text-4xl">
              Build your professional resume
            </h1>

            <p className="mt-2 text-sm text-(--muted)">
              Fill in your details and watch your resume update instantly.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            disabled={isDownloading || downloadUsed}
            className="primary-button w-fit disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDownloading
              ? "Processing..."
              : downloadUsed
                ? "Download Used"
                : hasNoCredits
                  ? "Unlock Premium"
                  : "Download PDF"}
          </button>
        </div>

        {downloadMessage && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-(--border) bg-(--surface) p-4 text-sm text-(--text)"
          >
            {downloadMessage}
          </div>
        )}

        <div className="mb-6 rounded-2xl border border-(--border) bg-(--surface) p-4">
          <p className="mb-3 text-sm font-semibold text-(--text)">
            Choose a resume template
          </p>

          <div className="flex flex-wrap gap-3">
            {templates.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTemplate(item.id)}
                className={`rounded-xl border px-4 py-3 text-left transition ${
                  template === item.id
                    ? "border-(--primary) bg-(--primary)/10"
                    : "border-(--border) hover:border-(--primary)"
                }`}
              >
                <span className="block text-sm font-semibold text-(--text)">
                  {item.name}
                </span>
                <span className="text-xs text-(--muted)">
                  {item.description}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid items-start gap-8 xl:grid-cols-[0.85fr_1.15fr]">
          {/* Resume Editor */}
          <div className="space-y-6">
            <section className="rounded-2xl border border-(--border) bg-(--surface) p-5 sm:p-6">
              <h2 className="mb-5 text-xl font-bold text-(--text)">
                Personal Information
              </h2>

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
                  ] as [keyof ResumeData, string][]
                ).map(([field, label]) => (
                  <label key={field} className={labelClass}>
                    {label}
                    <input
                      className={inputClass}
                      value={data[field] as string}
                      onChange={(event) =>
                        updateField(field, event.target.value)
                      }
                    />
                  </label>
                ))}
              </div>

              <label className={`${labelClass} mt-4`}>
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

              <label className={`${labelClass} mt-4`}>
                Skills (separate with commas)
                <textarea
                  rows={3}
                  className={inputClass}
                  value={data.skills}
                  onChange={(event) =>
                    updateField("skills", event.target.value)
                  }
                />
              </label>
            </section>

            {/* Education */}
            <section className="rounded-2xl border border-(--border) bg-(--surface) p-5 sm:p-6">
              <h2 className="mb-5 text-xl font-bold text-(--text)">
                Education
              </h2>

              {data.education.map((item, index) => (
                <div
                  key={index}
                  className="mb-5 space-y-3 rounded-xl border border-(--border) p-4"
                >
                  <input
                    className={inputClass}
                    placeholder="Degree"
                    value={item.degree}
                    onChange={(e) =>
                      updateItem("education", index, "degree", e.target.value)
                    }
                  />

                  <input
                    className={inputClass}
                    placeholder="Institution"
                    value={item.institution}
                    onChange={(e) =>
                      updateItem(
                        "education",
                        index,
                        "institution",
                        e.target.value,
                      )
                    }
                  />

                  <input
                    className={inputClass}
                    placeholder="Year"
                    value={item.year}
                    onChange={(e) =>
                      updateItem("education", index, "year", e.target.value)
                    }
                  />

                  <textarea
                    className={inputClass}
                    rows={2}
                    placeholder="Details"
                    value={item.details}
                    onChange={(e) =>
                      updateItem("education", index, "details", e.target.value)
                    }
                  />

                  <button
                    type="button"
                    onClick={() => removeItem("education", index)}
                    className="text-sm font-medium text-red-500 hover:underline"
                  >
                    Remove education
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={() => addItem("education")}
                className="text-sm font-semibold text-(--primary)"
              >
                + Add education
              </button>
            </section>

            {/* Experience */}
            <section className="rounded-2xl border border-(--border) bg-(--surface) p-5 sm:p-6">
              <h2 className="mb-5 text-xl font-bold text-(--text)">
                Work Experience
              </h2>

              {data.experience.map((item, index) => (
                <div
                  key={index}
                  className="mb-5 space-y-3 rounded-xl border border-(--border) p-4"
                >
                  <input
                    className={inputClass}
                    placeholder="Job title"
                    value={item.role}
                    onChange={(e) =>
                      updateItem("experience", index, "role", e.target.value)
                    }
                  />

                  <input
                    className={inputClass}
                    placeholder="Company"
                    value={item.company}
                    onChange={(e) =>
                      updateItem("experience", index, "company", e.target.value)
                    }
                  />

                  <input
                    className={inputClass}
                    placeholder="Duration"
                    value={item.duration}
                    onChange={(e) =>
                      updateItem("experience", index, "duration", e.target.value)
                    }
                  />

                  <textarea
                    className={inputClass}
                    rows={3}
                    placeholder="Describe your responsibilities and achievements"
                    value={item.details}
                    onChange={(e) =>
                      updateItem("experience", index, "details", e.target.value)
                    }
                  />

                  <button
                    type="button"
                    onClick={() => removeItem("experience", index)}
                    className="text-sm font-medium text-red-500 hover:underline"
                  >
                    Remove experience
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={() => addItem("experience")}
                className="text-sm font-semibold text-(--primary)"
              >
                + Add experience
              </button>
            </section>

            {/* Projects */}
            <section className="rounded-2xl border border-(--border) bg-(--surface) p-5 sm:p-6">
              <h2 className="mb-5 text-xl font-bold text-(--text)">
                Projects
              </h2>

              {data.projects.map((item, index) => (
                <div
                  key={index}
                  className="mb-5 space-y-3 rounded-xl border border-(--border) p-4"
                >
                  <input
                    className={inputClass}
                    placeholder="Project name"
                    value={item.name}
                    onChange={(e) =>
                      updateItem("projects", index, "name", e.target.value)
                    }
                  />

                  <input
                    className={inputClass}
                    placeholder="Technologies used"
                    value={item.technologies}
                    onChange={(e) =>
                      updateItem(
                        "projects",
                        index,
                        "technologies",
                        e.target.value,
                      )
                    }
                  />

                  <textarea
                    className={inputClass}
                    rows={3}
                    placeholder="Project description"
                    value={item.details}
                    onChange={(e) =>
                      updateItem("projects", index, "details", e.target.value)
                    }
                  />

                  <button
                    type="button"
                    onClick={() => removeItem("projects", index)}
                    className="text-sm font-medium text-red-500 hover:underline"
                  >
                    Remove project
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={() => addItem("projects")}
                className="text-sm font-semibold text-(--primary)"
              >
                + Add project
              </button>
            </section>
          </div>

          {/* Live Resume Preview */}
          <div className="xl:sticky xl:top-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold text-(--text)">
                Live Preview
              </h2>
              <span className="text-xs text-(--muted)">
                A4 document preview
              </span>
            </div>

            <article
              id="resume-preview"
              className={`resume-paper mx-auto min-h-280.75 w-full max-w-198.5 bg-white p-8 text-gray-800 shadow-xl sm:p-12 ${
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
                  className={`text-3xl font-bold tracking-tight ${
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

                <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-600">
                  {[
                    data.email,
                    data.phone,
                    data.location,
                    data.linkedin,
                    data.github,
                  ]
                    .filter(Boolean)
                    .map((value, index) => (
                      <span key={index}>{value}</span>
                    ))}
                </div>
              </header>

              <div className="mt-5 space-y-5 text-sm leading-relaxed">
                <section>
                  <h2 className="mb-2 border-b border-gray-300 pb-1 text-sm font-bold uppercase tracking-widest text-gray-900">
                    Professional Summary
                  </h2>
                  <p className="whitespace-pre-line text-gray-700">
                    {data.summary}
                  </p>
                </section>

                <section>
                  <h2 className="mb-2 border-b border-gray-300 pb-1 text-sm font-bold uppercase tracking-widest text-gray-900">
                    Technical Skills
                  </h2>
                  <p className="text-gray-700">{data.skills}</p>
                </section>

                <section>
                  <h2 className="mb-3 border-b border-gray-300 pb-1 text-sm font-bold uppercase tracking-widest text-gray-900">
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

                <section>
                  <h2 className="mb-3 border-b border-gray-300 pb-1 text-sm font-bold uppercase tracking-widest text-gray-900">
                    Projects
                  </h2>

                  {data.projects.map((item, index) => (
                    <div key={index} className="mb-4">
                      <h3 className="font-bold text-gray-900">
                        {item.name}
                      </h3>
                      <p className="text-xs font-medium text-violet-700">
                        {item.technologies}
                      </p>
                      <p className="mt-1 whitespace-pre-line text-gray-700">
                        {item.details}
                      </p>
                    </div>
                  ))}
                </section>

                <section>
                  <h2 className="mb-3 border-b border-gray-300 pb-1 text-sm font-bold uppercase tracking-widest text-gray-900">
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
                      <p className="text-gray-700">{item.details}</p>
                    </div>
                  ))}
                </section>
              </div>
            </article>

            <button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading || downloadUsed}
              className="primary-button mt-5 w-full disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isDownloading
                ? "Processing..."
                : downloadUsed
                  ? "Download Used"
                  : hasNoCredits
                    ? "Unlock Premium"
                    : "Download Resume as PDF"}
            </button>
          </div>
        </div>
      </section>

      {/* Premium Upgrade Modal */}
      {showUpgradeModal && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setShowUpgradeModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="premium-title"
            className="w-full max-w-md rounded-3xl border border-(--border) bg-(--surface) p-7 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-(--primary)/15 text-3xl">
              👑
            </div>

            <div className="text-center">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-(--primary)">
                HammerCV Premium
              </p>

              <h2
                id="premium-title"
                className="text-2xl font-bold text-(--text)"
              >
                Your free download is used
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-(--muted)">
                You've used your free resume creation credit. Unlock Premium
                to access more resume downloads and continue building your
                career.
              </p>

              <div className="my-6 rounded-2xl border border-(--border) bg-(--bg) p-4 text-left">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-(--muted)">
                    Free resume download
                  </span>
                  <span className="text-sm font-semibold text-(--text)">
                    1 / 1 used
                  </span>
                </div>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-(--border)">
                  <div className="h-full w-full rounded-full bg-(--primary)" />
                </div>

                <p className="mt-3 text-xs text-(--muted)">
                  Your resume editor and live preview are still available.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowUpgradeModal(false);
                  setShowComingSoon(true);
                }}
                className="primary-button w-full"
              >
                Unlock Premium
              </button>

              <button
                type="button"
                onClick={() => setShowUpgradeModal(false)}
                className="mt-3 w-full rounded-xl border border-(--border) px-5 py-3 text-sm font-semibold text-(--muted) transition hover:bg-(--bg) hover:text-(--text)"
              >
                Maybe Later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Coming Soon Modal */}
      {showComingSoon && (
        <div
          className="fixed inset-0 z-110 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setShowComingSoon(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="coming-soon-title"
            className="w-full max-w-sm rounded-3xl border border-(--border) bg-(--surface) p-7 text-center shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-(--primary)/15 text-3xl">
              🚀
            </div>

            <h2
              id="coming-soon-title"
              className="text-2xl font-bold text-(--text)"
            >
              Premium is coming soon!
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-(--muted)">
              We're working on HammerCV Premium. You'll be able to unlock
              additional features and resume downloads soon.
            </p>

            <button
              type="button"
              onClick={() => setShowComingSoon(false)}
              className="primary-button mt-6 w-full"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 0;
          }

          body {
            background: white !important;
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
          }
        }
      `}</style>
    </main>
  );
}
