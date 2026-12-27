import { useEffect, useRef, useState } from "react";

type ApplyJob = {
  id: string;
  job_title: string;
  employer_name: string | null;
  employer_logo: string | null;
  job_location: string | null;
  job_city: string | null;
  job_country: string | null;
  job_description: string | null;
  job_apply_link: string;
  job_is_remote: boolean;
  source: string;
};

type ApplyJobModalProps = {
  job: ApplyJob;
  onClose: () => void;
};

type MatchResult = {
  score: number;
  matched: string[];
  missing: string[];
};

const ignoredWords = new Set([
  "about", "above", "after", "again", "against",
  "also", "among", "being", "below", "between",
  "both", "could", "does", "during", "each",
  "from", "have", "having", "into", "more",
  "most", "other", "over", "same", "should",
  "some", "such", "than", "that", "their",
  "them", "then", "there", "these", "they",
  "this", "those", "through", "under", "until",
  "very", "what", "when", "where", "which",
  "while", "with", "would", "your", "will",
  "years", "year", "role", "work", "working",
  "company", "team", "position", "candidate",
  "looking", "join", "including", "must",
  "experience", "ability", "strong", "required",
  "requirements", "responsibilities", "skills",
  "excellent", "successful", "opportunity",
  "employment", "employer", "application",
  "apply", "benefits", "salary", "people",
  "environment", "provide", "available",
  "based", "equal", "business", "using",
  "ensure", "related", "within", "across",
  "make", "help", "need", "able", "preferred",
  "full", "time", "part", "remote", "career",
]);

const shortKeywords = new Set([
  "aws", "sql", "css", "seo", "sem", "crm",
  "erp", "api", "sap", "hr", "ui", "ux",
  "ai", "ml", "php", "c++", "c#", "git",
  "cad", "bim", "vat", "pmp", "qa", "ios",
  "b2b", "b2c", "etl", "kpi", "hse",
]);

function extractKeywords(text: string) {
  const normalized = text
    .toLowerCase()
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z]+;/g, " ");

  const words =
    normalized.match(/[a-z][a-z0-9+#.-]*/g) || [];

  const frequency = new Map<string, number>();

  for (const rawWord of words) {
    const word = rawWord.replace(/[.-]+$/, "");

    if (word.length < 4 && !shortKeywords.has(word)) {
      continue;
    }

    if (ignoredWords.has(word)) continue;

    frequency.set(word, (frequency.get(word) || 0) + 1);
  }

  return [...frequency.entries()]
    .sort((a, b) => {
      const priorityA = shortKeywords.has(a[0]) ? 2 : 0;
      const priorityB = shortKeywords.has(b[0]) ? 2 : 0;

      return b[1] + priorityB - (a[1] + priorityA);
    })
    .map(([word]) => word);
}

function calculateMatch(
  resumeText: string,
  description: string,
  title: string
): MatchResult | null {
  if (description.trim().length < 60) {
    return null;
  }

  const jobKeywords = extractKeywords(
    `${title} ${title} ${description}`
  ).slice(0, 25);

  const resumeKeywords = new Set(
    extractKeywords(resumeText)
  );

  if (jobKeywords.length < 5) {
    return null;
  }

  const matched = jobKeywords.filter((keyword) =>
    resumeKeywords.has(keyword)
  );

  const missing = jobKeywords.filter(
    (keyword) => !resumeKeywords.has(keyword)
  );

  return {
    score: Math.round(
      (matched.length / jobKeywords.length) * 100
    ),
    matched,
    missing,
  };
}

function formatKeyword(keyword: string) {
  const names: Record<string, string> = {
    aws: "AWS",
    sql: "SQL",
    javascript: "JavaScript",
    typescript: "TypeScript",
    react: "React",
    python: "Python",
    html: "HTML",
    css: "CSS",
    seo: "SEO",
    crm: "CRM",
    erp: "ERP",
    api: "API",
    php: "PHP",
    git: "Git",
    docker: "Docker",
    kubernetes: "Kubernetes",
    "node.js": "Node.js",
    "next.js": "Next.js",
    "c++": "C++",
    "c#": "C#",
  };

  return (
    names[keyword] ||
    keyword.charAt(0).toUpperCase() + keyword.slice(1)
  );
}

function safeApplicationLink(value: string) {
  try {
    const url = new URL(value);

    return ["https:", "http:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function downloadFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

export default function ApplyJobModal({
  job,
  onClose,
}: ApplyJobModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadVersion = useRef(0);

  const [resume, setResume] = useState<File | null>(null);
  const [match, setMatch] = useState<MatchResult | null>(null);
  const [reading, setReading] = useState(false);

  const [error, setError] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [copied, setCopied] = useState(false);

  const [fullName, setFullName] = useState("");
  const [achievement, setAchievement] = useState("");

  const [showLetter, setShowLetter] = useState(false);
  const [dragging, setDragging] = useState(false);

  const company = job.employer_name || "the hiring team";

  const countryNames: Record<string, string> = {
    AE: "United Arab Emirates",
    SA: "Saudi Arabia",
    QA: "Qatar",
    KW: "Kuwait",
    BH: "Bahrain",
    OM: "Oman",
  };

  const rawCity =
    job.job_city ||
    job.job_location?.split("•")[0]?.trim() ||
    "";

  const city = rawCity === "دبي" ? "Dubai" : rawCity;

  const country =
    countryNames[job.job_country?.toUpperCase() || ""] ||
    job.job_country ||
    "";

  const location = job.job_is_remote
    ? job.job_location || "Remote"
    : [city, country].filter(Boolean).join(", ") ||
      "See job listing";

  const validLink = safeApplicationLink(job.job_apply_link);

  const sourceNames: Record<string, string> = {
    jsearch: "JSearch",
    remotive: "Remotive",
    himalayas: "Himalayas",
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    const oldOverflow = document.body.style.overflow;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    document.body.style.overflow = "hidden";

    return () => {
      uploadVersion.current++;

      if (dialog?.open) {
        dialog.close();
      }

      document.body.style.overflow = oldOverflow;
    };
  }, []);

  async function handleResume(file: File) {
    const version = ++uploadVersion.current;

    setError("");
    setMatch(null);
    setResume(null);
    setCoverLetter("");
    setShowLetter(false);
    setReading(false);

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please upload a PDF resume.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Your resume must be smaller than 5 MB.");
      return;
    }

    setReading(true);

    try {
      const pdfjs = await import("pdfjs-dist");

      const worker = await import(
        "pdfjs-dist/build/pdf.worker.min.mjs?url"
      );

      pdfjs.GlobalWorkerOptions.workerSrc = worker.default;

      const buffer = await file.arrayBuffer();

    const loadingTask = pdfjs.getDocument({
  data: buffer,
});

      let resumeText = "";

      try {
        const pdf = await loadingTask.promise;

        const pages = Math.min(pdf.numPages, 10);

        for (let i = 1; i <= pages; i++) {
          if (version !== uploadVersion.current) return;

          const page = await pdf.getPage(i);
          const content = await page.getTextContent();

          resumeText +=
            content.items
              .map((item) => ("str" in item ? item.str : ""))
              .join(" ") + " ";

          page.cleanup();
        }
      } finally {
        await loadingTask.destroy();
      }

      if (version !== uploadVersion.current) return;

      setResume(file);

      if (resumeText.trim().length < 50) {
        setError(
          "We couldn't extract enough text. Try a text-based PDF instead of a scanned resume."
        );
        return;
      }

      const result = calculateMatch(
        resumeText,
        job.job_description || "",
        job.job_title
      );

      setMatch(result);
    } catch (err) {
      console.error("Resume processing failed", err);

      if (version === uploadVersion.current) {
        setError(
          "Unable to read this PDF. Please try an unlocked, text-based resume."
        );
      }
    } finally {
      if (version === uploadVersion.current) {
        setReading(false);
      }
    }
  }

  function generateCoverLetter() {
    const name = fullName.trim() || "[Your name]";

    const relevantKeywords = (match?.matched || [])
      .slice(0, 4)
      .map(formatKeyword)
      .join(", ");

    const experienceParagraph = achievement.trim()
      ? achievement.trim()
      : "[Add a specific achievement that demonstrates your relevant experience.]";

    const letter = `Dear Hiring Manager,

I am writing to apply for the ${job.job_title} position at ${company}. I am interested in the opportunity to contribute to your team and bring my experience to this role.

${experienceParagraph}

${
  relevantKeywords
    ? `My resume highlights experience related to ${relevantKeywords}. I would welcome the opportunity to discuss how this background could support your team's priorities.`
    : "I would welcome the opportunity to discuss how my background and professional interests align with the requirements of this position."
}

Thank you for considering my application. I look forward to discussing the position and learning more about your team.

Kind regards,
${name}`;

    setCoverLetter(letter);
    setCopied(false);
  }

  async function copyCoverLetter() {
    try {
      await navigator.clipboard.writeText(coverLetter);

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError(
        "Clipboard access is unavailable. Select and copy the letter manually."
      );
    }
  }

  function downloadCoverLetter() {
    const blob = new Blob([coverLetter], {
      type: "text/plain;charset=utf-8",
    });

    downloadFile(
      blob,
      `Cover_Letter_${job.job_title.replace(/[^a-z0-9]+/gi, "_")}.txt`
    );
  }

  const scoreColor =
    (match?.score || 0) >= 75
      ? "#059669"
      : (match?.score || 0) >= 50
        ? "#2563eb"
        : "#d97706";

  return (
    <dialog
      ref={dialogRef}
      className="ham-apply-modal"
      aria-labelledby="ham-apply-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          const box = event.currentTarget.getBoundingClientRect();

          if (
            event.clientX < box.left ||
            event.clientX > box.right ||
            event.clientY < box.top ||
            event.clientY > box.bottom
          ) {
            onClose();
          }
        }
      }}
    >
      <style>{modalStyles}</style>

      <div className="ham-modal-inner">
        <header className="ham-modal-header">
          <div>
            <div className="ham-small-brand">
              HAMMERCV
            </div>

            <h2 id="ham-apply-title">
              Prepare your application
            </h2>
          </div>

          <button
            className="ham-close"
            onClick={onClose}
            aria-label="Close application"
          >
            ×
          </button>
        </header>

        <div className="ham-modal-body">
          <section className="ham-job-summary">
            <div className="ham-company-avatar">
              {company.charAt(0).toUpperCase()}
            </div>

            <div>
              <h3>{job.job_title}</h3>

              <p>{company}</p>

              <small>{location}</small>
            </div>
          </section>

          <div className="ham-section-heading">
            <h3>Your resume</h3>

            <span>PDF · Max 5 MB</span>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept=".pdf,application/pdf"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];

              if (file) {
                void handleResume(file);
              }

              event.target.value = "";
            }}
          />

          {!resume && !reading && (
            <button
              className={`ham-upload ${
                dragging ? "ham-dragging" : ""
              }`}
              onClick={() => inputRef.current?.click()}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);

                const file = event.dataTransfer.files?.[0];

                if (file) {
                  void handleResume(file);
                }
              }}
            >
              <div className="ham-upload-icon">
                <svg
                  width="25"
                  height="25"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 16V3" />
                  <path d="M7 8l5-5 5 5" />
                  <path d="M4 16v4h16v-4" />
                </svg>
              </div>

              <strong>Upload your resume</strong>

              <span>Click to browse or drag and drop a PDF</span>
            </button>
          )}

          {reading && (
            <div className="ham-analyzing" role="status">
              <div className="ham-spinner" />

              <div>
                <strong>Analyzing your resume</strong>
                <p>Comparing keywords with this job...</p>
              </div>
            </div>
          )}

          {resume && !reading && (
            <div className="ham-resume-file">
              <div className="ham-pdf-icon">PDF</div>

              <div className="ham-file-info">
                <strong>{resume.name}</strong>

                <small>
                  {(resume.size / 1024).toFixed(1)} KB
                </small>
              </div>

              <button
                className="ham-change"
                onClick={() => inputRef.current?.click()}
              >
                Change
              </button>
            </div>
          )}

          {error && (
            <div className="ham-error" role="alert">
              {error}
            </div>
          )}

          {match && !reading && (
            <section className="ham-match-panel">
              <div className="ham-match-header">
                <div>
                  <h3>Resume keyword match</h3>

                  <p>
                    {match.matched.length} of{" "}
                    {match.matched.length + match.missing.length}{" "}
                    keywords found
                  </p>
                </div>

                <strong style={{ color: scoreColor }}>
                  {match.score}%
                </strong>
              </div>

              <div
                className="ham-progress"
                role="progressbar"
                aria-label="Resume keyword match"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={match.score}
              >
                <div
                  className="ham-progress-value"
                  style={{
                    width: `${match.score}%`,
                    background: scoreColor,
                  }}
                />
              </div>

              {match.matched.length > 0 && (
                <div className="ham-keyword-section">
                  <h4>Matching keywords</h4>

                  <div className="ham-keywords">
                    {match.matched.slice(0, 8).map((word) => (
                      <span
                        key={word}
                        className="ham-keyword-good"
                      >
                        ✓ {formatKeyword(word)}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {match.missing.length > 0 && (
                <div className="ham-keyword-section">
                  <h4>Keywords to review</h4>

                  <div className="ham-keywords">
                    {match.missing.slice(0, 8).map((word) => (
                      <span
                        key={word}
                        className="ham-keyword-missing"
                      >
                        {formatKeyword(word)}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <p className="ham-score-note">
                This measures keyword overlap only. It does
                not predict hiring decisions. Include skills
                only when they reflect your experience.
              </p>
            </section>
          )}

          {resume && !match && !reading && !error && (
            <p className="ham-score-note">
              This listing doesn't contain enough information
              to calculate a reliable keyword match.
            </p>
          )}

          <div className="ham-tools">
            <button
              className="ham-secondary"
              disabled={!resume || reading}
              onClick={() => {
                if (resume) {
                  downloadFile(resume, resume.name);
                }
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3v12" />
                <path d="M7 10l5 5 5-5" />
                <path d="M4 17v4h16v-4" />
              </svg>

              Download CV
            </button>

            <button
              className="ham-secondary ham-letter-button"
              onClick={() => setShowLetter(!showLetter)}
              aria-expanded={showLetter}
            >
              <span aria-hidden="true">✦</span>

              {showLetter
                ? "Close cover letter"
                : "Generate cover letter"}
            </button>
          </div>

          {showLetter && (
            <section className="ham-letter-panel">
              <h3>Create your cover letter</h3>

              <p>
                Personalize your introduction for {company}.
              </p>

              <label>
                Your full name

                <input
                  type="text"
                  placeholder="Enter your name"
                  value={fullName}
                  onChange={(event) =>
                    setFullName(event.target.value)
                  }
                />
              </label>

              <label>
                Relevant experience or achievement

                <textarea
                  rows={3}
                  placeholder="Describe a relevant project, responsibility or measurable achievement."
                  value={achievement}
                  onChange={(event) =>
                    setAchievement(event.target.value)
                  }
                />
              </label>

              <button
                className="ham-generate"
                onClick={generateCoverLetter}
              >
                ✦ {coverLetter ? "Regenerate letter" : "Create draft"}
              </button>

              {coverLetter && (
                <div className="ham-letter-result">
                  <label>
                    Your editable cover letter

                    <textarea
                      rows={12}
                      value={coverLetter}
                      onChange={(event) =>
                        setCoverLetter(event.target.value)
                      }
                    />
                  </label>

                  <div className="ham-letter-actions">
                    <button
                      className="ham-secondary"
                      onClick={copyCoverLetter}
                    >
                      {copied ? "✓ Copied" : "Copy letter"}
                    </button>

                    <button
                      className="ham-secondary"
                      onClick={downloadCoverLetter}
                    >
                      Download TXT
                    </button>
                  </div>

                  <small>
                    Review all details and replace any
                    placeholders before submitting.
                  </small>
                </div>
              )}
            </section>
          )}

          <div className="ham-privacy">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <rect
                x="5"
                y="10"
                width="14"
                height="11"
                rx="2"
              />

              <path d="M8 10V7a4 4 0 018 0v3" />
            </svg>

            <span>
              Your resume is processed on this device.
              HammerCV does not upload or submit it.
            </span>
          </div>
        </div>

        <footer className="ham-modal-footer">
          {validLink ? (
            <>
              <a
                className="ham-continue"
                href={job.job_apply_link}
                target="_blank"
                rel="noopener noreferrer"
              >
                Continue to application
                <span aria-hidden="true">↗</span>
              </a>

              <a
                className="ham-skip"
                href={job.job_apply_link}
                target="_blank"
                rel="noopener noreferrer"
              >
                Skip and apply directly ↗
              </a>

              <p>
                Complete your application on the external site.
                {" "}
                <a
                  href={job.job_apply_link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Source: {sourceNames[job.source] || job.source}
                </a>
              </p>
            </>
          ) : (
            <p role="alert">
              This application link is unavailable.
            </p>
          )}
        </footer>
      </div>
    </dialog>
  );
}

const modalStyles = `
.ham-apply-modal {
  width: min(560px, calc(100% - 28px));
  max-width: 560px;
  max-height: 92vh;
  max-height: 92dvh;
  padding: 0;
  margin: auto;
  border: 0;
  border-radius: 24px;
  background: white;
  color: #17263d;
  box-shadow: 0 30px 100px rgba(15, 30, 60, .25);
  overflow: hidden;
  font-family: Inter, -apple-system, BlinkMacSystemFont,
    "Segoe UI", sans-serif;
}

.ham-apply-modal[open] {
  animation: hamModalEnter .3s cubic-bezier(.2,.8,.2,1);
}

.ham-apply-modal::backdrop {
  background: rgba(15, 23, 42, .52);
  backdrop-filter: blur(6px);
  animation: hamFade .25s ease;
}

.ham-apply-modal * {
  box-sizing: border-box;
}

.ham-apply-modal h2,
.ham-apply-modal h3,
.ham-apply-modal h4,
.ham-apply-modal p {
  margin: 0;
}

.ham-apply-modal button {
  font: inherit;
  cursor: pointer;
  border: none;
  background: none;
}

.ham-apply-modal button:disabled {
  opacity: .45;
  cursor: not-allowed;
}

.ham-apply-modal button:focus-visible,
.ham-apply-modal a:focus-visible {
  outline: 3px solid #9dbfff;
  outline-offset: 3px;
}

.ham-modal-inner {
  display: flex;
  flex-direction: column;
  max-height: 92vh;
  max-height: 92dvh;
}

.ham-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  padding: 23px 26px;
  border-bottom: 1px solid #e8edf4;
  background: #fff;
}

.ham-small-brand {
  color: #1756c5;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2px;
  margin-bottom: 5px;
}

.ham-modal-header h2 {
  font-size: 21px;
  font-weight: 750;
  letter-spacing: -.6px;
  line-height: 1.3;
}

.ham-apply-modal .ham-close {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  background: #f1f5f9;
  border-radius: 50%;
  color: #475569;
  font-size: 25px;
  line-height: 1;
  transition: all .2s;
}

.ham-apply-modal .ham-close:hover {
  background: #e2e8f0;
  transform: rotate(8deg);
}

.ham-modal-body {
  padding: 24px 26px;
  overflow-y: auto;
  min-height: 0;
  scrollbar-width: thin;
  scrollbar-color: #d5dfea transparent;
}

.ham-job-summary {
  display: flex;
  align-items: center;
  gap: 15px;
  background: linear-gradient(120deg, #f0f5ff, #f8faff);
  border: 1px solid #e0eaff;
  border-radius: 16px;
  padding: 18px;
  overflow-wrap: anywhere;
}

.ham-company-avatar {
  width: 51px;
  height: 51px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  background: #fff;
  border: 1px solid #dbe7ff;
  border-radius: 13px;
  color: #1756c5;
  font-size: 23px;
  font-weight: 800;
}

.ham-job-summary h3 {
  font-size: 17px;
  line-height: 1.4;
  font-weight: 750;
  margin-bottom: 3px;
}

.ham-job-summary p {
  font-size: 14px;
  color: #334155;
  font-weight: 500;
}

.ham-job-summary small {
  font-size: 12px;
  color: #64748b;
}

.ham-section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 23px 0 11px;
}

.ham-section-heading h3 {
  font-size: 15px;
  font-weight: 700;
}

.ham-section-heading span {
  color: #64748b;
  font-size: 12px;
}

.ham-apply-modal .ham-upload {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 23px 12px;
  width: 100%;
  border: 1.5px dashed #b5c9e8;
  border-radius: 14px;
  background: #f9fbff;
  color: #1756c5;
  transition: all .25s;
}

.ham-apply-modal .ham-upload:hover,
.ham-apply-modal .ham-dragging {
  background: #edf4ff;
  border-color: #1756c5;
  transform: translateY(-2px);
}

.ham-upload-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 13px;
  background: #e5eeff;
  margin-bottom: 3px;
}

.ham-upload strong {
  font-size: 15px;
}

.ham-upload span {
  font-size: 12px;
  color: #64748b;
}

.ham-resume-file,
.ham-analyzing {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 15px;
  border: 1px solid #dce5ef;
  border-radius: 13px;
  animation: hamRise .3s ease;
}

.ham-pdf-icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 42px;
  height: 46px;
  background: #fff0f0;
  color: #dc2626;
  border-radius: 9px;
  font-size: 11px;
  font-weight: 800;
}

.ham-file-info {
  flex: 1;
  min-width: 0;
}

.ham-file-info strong {
  display: block;
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ham-file-info small {
  color: #64748b;
  font-size: 12px;
}

.ham-apply-modal .ham-change {
  color: #1756c5;
  font-size: 13px;
  font-weight: 600;
}

.ham-analyzing {
  background: #f5f8ff;
  font-size: 14px;
}

.ham-analyzing p {
  font-size: 12px;
  color: #64748b;
  margin-top: 3px;
}

.ham-spinner {
  width: 27px;
  height: 27px;
  border-radius: 50%;
  border: 3px solid #dbeafe;
  border-top-color: #1756c5;
  animation: hamSpin .8s linear infinite;
}

.ham-error {
  margin-top: 12px;
  padding: 12px;
  background: #fff1f2;
  border-radius: 10px;
  color: #b91c1c;
  font-size: 13px;
}

.ham-match-panel {
  margin-top: 19px;
  padding: 19px;
  background: #fafbfd;
  border: 1px solid #e5ebf3;
  border-radius: 15px;
  animation: hamRise .4s ease;
}

.ham-match-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ham-match-header h3 {
  font-size: 15px;
  font-weight: 700;
}

.ham-match-header p {
  font-size: 12px;
  color: #64748b;
  margin-top: 4px;
}

.ham-match-header > strong {
  font-size: 28px;
  letter-spacing: -1px;
}

.ham-progress {
  height: 9px;
  background: #e5eaf1;
  border-radius: 20px;
  overflow: hidden;
  margin: 15px 0 18px;
}

.ham-progress-value {
  height: 100%;
  border-radius: 20px;
  transform-origin: left;
  animation: hamProgress .9s cubic-bezier(.2,.8,.2,1);
}

.ham-keyword-section {
  margin-top: 15px;
}

.ham-keyword-section h4 {
  font-size: 13px;
  font-weight: 650;
  margin-bottom: 9px;
}

.ham-keywords {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.ham-keywords span {
  border-radius: 7px;
  padding: 5px 9px;
  font-size: 12px;
  font-weight: 600;
  animation: hamRise .3s ease;
}

.ham-keyword-good {
  background: #dcfce7;
  color: #166534;
}

.ham-keyword-missing {
  background: #fff1d6;
  color: #92400e;
}

.ham-apply-modal .ham-score-note {
  font-size: 12px;
  margin-top: 15px;
  color: #64748b;
  line-height: 1.6;
}

.ham-tools,
.ham-letter-actions {
  display: grid;
  grid-template-columns: 1fr 1.3fr;
  gap: 10px;
  margin-top: 20px;
}

.ham-apply-modal .ham-secondary {
  display: flex;
  gap: 7px;
  justify-content: center;
  align-items: center;
  padding: 13px 9px;
  border-radius: 11px;
  border: 1px solid #d7e1ed;
  background: white;
  color: #334155;
  font-weight: 600;
  font-size: 13px;
  transition: all .2s;
}

.ham-apply-modal .ham-secondary:hover:not(:disabled) {
  transform: translateY(-2px);
  border-color: #1756c5;
  color: #1756c5;
}

.ham-apply-modal .ham-letter-button {
  color: #6941c6;
  border-color: #e2d8ff;
  background: #f7f4ff;
}

.ham-letter-panel {
  background: #faf8ff;
  border: 1px solid #e8e0fb;
  padding: 18px;
  margin-top: 16px;
  border-radius: 15px;
  animation: hamRise .3s ease;
}

.ham-letter-panel h3 {
  font-size: 16px;
}

.ham-letter-panel p {
  color: #64748b;
  font-size: 13px;
  margin-top: 5px;
}

.ham-letter-panel label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #334155;
  margin-top: 15px;
}

.ham-letter-panel input,
.ham-letter-panel textarea {
  display: block;
  width: 100%;
  padding: 12px;
  border: 1px solid #dbe2ed;
  border-radius: 9px;
  background: white;
  margin-top: 6px;
  font: inherit;
  font-weight: 400;
  color: #1e293b;
  resize: vertical;
  line-height: 1.6;
}

.ham-letter-panel input:focus,
.ham-letter-panel textarea:focus {
  outline: 3px solid #e4dcff;
  border-color: #8b5cf6;
}

.ham-apply-modal .ham-generate {
  background: #6941c6;
  color: white;
  width: 100%;
  padding: 13px;
  border-radius: 10px;
  margin-top: 14px;
  font-weight: 600;
  font-size: 14px;
}

.ham-letter-result {
  animation: hamRise .3s ease;
}

.ham-letter-result small {
  display: block;
  margin-top: 12px;
  color: #64748b;
  font-size: 12px;
}

.ham-privacy {
  display: flex;
  gap: 9px;
  align-items: flex-start;
  font-size: 12px;
  color: #64748b;
  line-height: 1.6;
  margin-top: 19px;
}

.ham-privacy svg {
  flex-shrink: 0;
  color: #059669;
}

.ham-modal-footer {
  flex-shrink: 0;
  padding: 18px 26px 20px;
  background: white;
  border-top: 1px solid #e8edf4;
  text-align: center;
}

.ham-apply-modal .ham-continue {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  background: #1756c5;
  color: white;
  text-decoration: none;
  border-radius: 12px;
  padding: 15px;
  font-size: 15px;
  font-weight: 700;
  transition: all .2s;
}

.ham-apply-modal .ham-continue:hover {
  background: #103f99;
  transform: translateY(-2px);
  box-shadow: 0 7px 18px rgba(23,86,197,.2);
}

.ham-apply-modal .ham-skip {
  display: inline-block;
  margin-top: 13px;
  text-decoration: none;
  color: #1756c5;
  font-size: 13px;
  font-weight: 600;
}

.ham-apply-modal .ham-skip:hover {
  text-decoration: underline;
}

.ham-modal-footer p {
  font-size: 11px;
  line-height: 1.6;
  color: #64748b;
  margin-top: 10px;
}

.ham-modal-footer p a {
  color: #1756c5;
}

@keyframes hamModalEnter {
  from {
    opacity: 0;
    transform: translateY(24px) scale(.96);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes hamFade {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes hamRise {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes hamProgress {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}

@keyframes hamSpin {
  to { transform: rotate(360deg); }
}

@media (max-width: 600px) {
  .ham-apply-modal {
    width: 100%;
    max-width: 100%;
    max-height: 95dvh;
    margin: auto 0 0;
    border-radius: 24px 24px 0 0;
  }

  .ham-modal-inner {
    max-height: 95dvh;
  }

  .ham-modal-header {
    padding: 18px;
  }

  .ham-modal-header h2 {
    font-size: 19px;
  }

  .ham-modal-body {
    padding: 18px;
  }

  .ham-modal-footer {
    padding: 15px 18px;
    padding-bottom: max(15px, env(safe-area-inset-bottom));
  }

  .ham-job-summary {
    padding: 14px;
  }

  .ham-job-summary h3 {
    font-size: 16px;
  }

  .ham-match-panel {
    padding: 15px;
  }

  .ham-tools {
    grid-template-columns: 1fr;
  }

  .ham-letter-panel input,
  .ham-letter-panel textarea {
    font-size: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ham-apply-modal,
  .ham-apply-modal *,
  .ham-apply-modal::backdrop {
    animation: none !important;
    transition: none !important;
  }
}
`;