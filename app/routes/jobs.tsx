import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "~/lib/supabase";
import ApplyJobModal from "~/components/ApplyJobModal";

export function meta() {
  return [
    {
      title: "Find Remote & Gulf Jobs | HammerCV",
    },
    {
      name: "description",
      content:
        "Explore remote jobs and career opportunities across Dubai, UAE, Saudi Arabia, Qatar, Kuwait, Oman and Bahrain with HammerCV.",
    },
  ];
}

type Job = {
  id: string;
  source: string;
  job_title: string;
  employer_name: string | null;
  employer_logo: string | null;
  job_description: string | null;
  job_location: string | null;
  job_city: string | null;
  job_country: string | null;
  job_is_remote: boolean;
  job_employment_type: string | null;
  job_min_salary: number | null;
  job_max_salary: number | null;
  job_salary_currency: string | null;
  job_salary_period: string | null;
  job_apply_link: string;
  job_posted_at: string | null;
  job_expires_at: string | null;
  created_at: string;
};

const gulfCountries: Record<string, string> = {
  AE: "United Arab Emirates",
  SA: "Saudi Arabia",
  QA: "Qatar",
  KW: "Kuwait",
  BH: "Bahrain",
  OM: "Oman",
};

const sources: Record<string, string> = {
  remotive: "Remotive",
  himalayas: "Himalayas",
  jsearch: "JSearch",
};

const jobRoles = [
  "Frontend Developer",
  "Frontend Engineer",
  "Full Stack Developer",
  "Finance Manager",
  "Financial Analyst",
  "Flutter Developer",
  "Freelance Writer",
  "Food and Beverage Manager",
  "Forklift Operator",
  "Facility Manager",
  "Software Engineer",
  "Software Developer",
  "Senior Software Engineer",
  "Backend Developer",
  "Web Developer",
  "React Developer",
  "React Native Developer",
  "Java Developer",
  "JavaScript Developer",
  "Python Developer",
  "PHP Developer",
  "Node.js Developer",
  "Android Developer",
  "iOS Developer",
  "Mobile App Developer",
  "WordPress Developer",
  "UI UX Designer",
  "Graphic Designer",
  "Product Designer",
  "Product Manager",
  "Project Manager",
  "Program Manager",
  "Data Analyst",
  "Data Scientist",
  "Data Engineer",
  "Database Administrator",
  "Machine Learning Engineer",
  "AI Engineer",
  "DevOps Engineer",
  "Cloud Engineer",
  "Cybersecurity Analyst",
  "Network Engineer",
  "IT Support Engineer",
  "System Administrator",
  "QA Engineer",
  "Software Tester",
  "Automation Engineer",
  "Accountant",
  "Senior Accountant",
  "Accounts Assistant",
  "Accounts Manager",
  "Auditor",
  "Banking Officer",
  "Business Analyst",
  "Business Development Executive",
  "Business Development Manager",
  "HR Executive",
  "HR Manager",
  "Recruiter",
  "Talent Acquisition Specialist",
  "Administrative Assistant",
  "Office Assistant",
  "Office Administrator",
  "Receptionist",
  "Executive Assistant",
  "Virtual Assistant",
  "Data Entry Operator",
  "Customer Support",
  "Customer Service Representative",
  "Customer Success Manager",
  "Call Center Executive",
  "Sales Executive",
  "Sales Manager",
  "Sales Representative",
  "Digital Marketing Executive",
  "Marketing Manager",
  "Social Media Manager",
  "SEO Specialist",
  "Content Writer",
  "Copywriter",
  "Video Editor",
  "Civil Engineer",
  "Mechanical Engineer",
  "Electrical Engineer",
  "Site Engineer",
  "Construction Manager",
  "Safety Officer",
  "Planning Engineer",
  "Quantity Surveyor",
  "Architect",
  "Interior Designer",
  "AutoCAD Designer",
  "Electrician",
  "Plumber",
  "Technician",
  "Warehouse Assistant",
  "Warehouse Supervisor",
  "Logistics Coordinator",
  "Supply Chain Manager",
  "Procurement Officer",
  "Driver",
  "Delivery Driver",
  "Heavy Vehicle Driver",
  "Security Guard",
  "Registered Nurse",
  "Staff Nurse",
  "Healthcare Assistant",
  "Pharmacist",
  "Doctor",
  "Teacher",
  "English Teacher",
  "Online Tutor",
  "Hotel Manager",
  "Hotel Receptionist",
  "Housekeeping",
  "Chef",
  "Waiter",
  "Restaurant Manager",
  "Barista",
  "Operations Manager",
  "Operations Executive",
  "Intern",
  "Graduate Trainee",
];

const locations = [
  "Remote",
  "Worldwide",
  "Dubai",
  "Abu Dhabi",
  "Sharjah",
  "United Arab Emirates",
  "Saudi Arabia",
  "Riyadh",
  "Jeddah",
  "Qatar",
  "Doha",
  "Kuwait",
  "Oman",
  "Muscat",
  "Bahrain",
  "Manama",
  "India",
  "USA",
  "Canada",
  "United Kingdom",
];

const tabs = ["All Jobs", "Remote", "Gulf Jobs", "Saved"];

const PAGE_SIZE = 10;

const SAVED_KEY = "hammercv-saved-jobs";

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/[-_/]+/g, " ")
    .replace(/\bfront end\b/g, "frontend")
    .replace(/\bback end\b/g, "backend")
    .replace(/\bfullstack\b/g, "full stack")
    .replace(/\s+/g, " ")
    .trim();
}

function getLocation(job: Job) {
  if (job.job_is_remote) {
    return job.job_location || "Remote";
  }

  const countryCode = job.job_country?.toUpperCase() || "";

  const country = gulfCountries[countryCode] || countryCode;

  const rawCity =
    job.job_city ||
    job.job_location?.split("•")[0]?.trim() ||
    "";

  const translatedCities: Record<string, string> = {
    دبي: "Dubai",
    الرياض: "Riyadh",
    جدة: "Jeddah",
    الدوحة: "Doha",
    مسقط: "Muscat",
    الشارقة: "Sharjah",
    "أبو ظبي": "Abu Dhabi",
  };

  const city = translatedCities[rawCity] || rawCity;

  if (city && country) {
    return normalize(city).includes(normalize(country))
      ? city
      : `${city}, ${country}`;
  }

  return city || country || "Location unavailable";
}

function getSalary(job: Job) {
  const min = job.job_min_salary;
  const max = job.job_max_salary;

  if (min == null && max == null) return "";

  const currency = job.job_salary_currency || "";
  const period = job.job_salary_period || "";

  const format = (number: number) =>
    Number(number).toLocaleString("en-US");

  const amount =
    min != null && max != null
      ? `${format(min)} – ${format(max)}`
      : min != null
        ? `From ${format(min)}`
        : `Up to ${format(max!)}`;

  return `${currency} ${amount} ${
    period ? `/ ${period}` : ""
  }`.trim();
}

function getPostedDate(date: string | null) {
  if (!date) return "Date unavailable";

  const time = new Date(date).getTime();

  if (!Number.isFinite(time)) {
    return "Date unavailable";
  }

  const days = Math.max(
    0,
    Math.floor((Date.now() - time) / 86400000)
  );

  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days >= 30) return "30+ days ago";

  return `${days} days ago`;
}

function isSafeLink(value: string) {
  try {
    const url = new URL(value);

    return ["https:", "http:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function isGulf(job: Job) {
  return Object.prototype.hasOwnProperty.call(
    gulfCountries,
    job.job_country?.toUpperCase() || ""
  );
}

function cleanDescription(value: string | null) {
  if (!value) {
    return "Visit the original listing to read the complete job description.";
  }

  return value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<li>/gi, "\n• ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function Icon({
  name,
  size = 20,
  filled = false,
}: {
  name: string;
  size?: number;
  filled?: boolean;
}) {
  const paths: Record<string, string> = {
    home: "M3 10L12 3L21 10V21H15V14H9V21H3Z",
    search:
      "M21 21L16 16M19 11A8 8 0 1 1 3 11A8 8 0 1 1 19 11Z",
    location:
      "M20 10C20 16 12 22 12 22S4 16 4 10A8 8 0 1 1 20 10ZM15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10Z",
    bookmark:
      "M19 21L12 16L5 21V5A2 2 0 0 1 7 3H17A2 2 0 0 1 19 5Z",
    arrow: "M5 12H19M12 5L19 12L12 19",
    external: "M7 17L17 7M7 7H17V17",
    close: "M6 6L18 18M18 6L6 18",
    briefcase:
      "M3 7H21V21H3ZM8 7V4H16V7M3 12H21M12 10V14",
    globe:
      "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12ZM2 12H22M12 2C17 7 17 17 12 22M12 2C7 7 7 17 12 22",
    clock:
      "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12ZM12 6V12L16 14",
    back: "M19 12H5M12 19L5 12L12 5",
    sparkle:
      "M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5Z",
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill={filled ? "currentColor" : "none"}
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path d={paths[name]} />
    </svg>
  );
}

function CompanyLogo({ job }: { job: Job }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="hj-logo">
      {job.employer_logo?.startsWith("https://") && !failed ? (
        <img
          src={job.employer_logo}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <span>
          {job.employer_name?.charAt(0).toUpperCase() || "H"}
        </span>
      )}
    </div>
  );
}

function Autocomplete({
  id,
  value,
  onChange,
  options,
  placeholder,
  icon,
  heading,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder: string;
  icon: string;
  heading: string;
}) {
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions = useMemo(() => {
    const query = normalize(value);

    if (!query) return [];

    const unique = new Map<string, string>();

    for (const option of options) {
      const key = normalize(option);

      if (key && !unique.has(key)) {
        unique.set(key, option);
      }
    }

    const list = Array.from(unique.values());

    const startsWith = list.filter((option) =>
      normalize(option).startsWith(query)
    );

    const wordMatches = list.filter((option) => {
      const text = normalize(option);

      return (
        !text.startsWith(query) &&
        text.split(" ").some((word) => word.startsWith(query))
      );
    });

    const contains = list.filter((option) => {
      const text = normalize(option);

      return (
        query.length >= 3 &&
        text.includes(query) &&
        !text.startsWith(query) &&
        !text.split(" ").some((word) => word.startsWith(query))
      );
    });

    return [...startsWith, ...wordMatches, ...contains]
      .filter((option) => normalize(option) !== query)
      .slice(0, 8);
  }, [value, options]);

  const visible = open && suggestions.length > 0;

  useEffect(() => {
    function outsideClick(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", outsideClick);

    return () => {
      document.removeEventListener("pointerdown", outsideClick);
    };
  }, []);

  useEffect(() => {
    if (highlighted >= 0 && visible) {
      document
        .getElementById(`${id}-option-${highlighted}`)
        ?.scrollIntoView({
          block: "nearest",
        });
    }
  }, [highlighted, visible, id]);

  function selectSuggestion(option: string) {
    onChange(option);
    setOpen(false);
    setHighlighted(-1);
  }

  return (
    <div className="hj-autocomplete" ref={containerRef}>
      <div className="hj-input-wrap">
        <Icon name={icon} size={21} />

        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-label={placeholder}
          aria-autocomplete="list"
          aria-expanded={visible}
          aria-controls={visible ? `${id}-list` : undefined}
          aria-activedescendant={
            visible && suggestions[highlighted]
              ? `${id}-option-${highlighted}`
              : undefined
          }
          value={value}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onChange={(event) => {
            onChange(event.target.value);
            setOpen(true);
            setHighlighted(-1);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false);
              setHighlighted(-1);
              return;
            }

            if (!suggestions.length) return;

            if (event.key === "ArrowDown") {
              event.preventDefault();
              setOpen(true);

              setHighlighted((previous) =>
                previous >= suggestions.length - 1
                  ? 0
                  : previous + 1
              );
            }

            if (event.key === "ArrowUp") {
              event.preventDefault();
              setOpen(true);

              setHighlighted((previous) =>
                previous <= 0
                  ? suggestions.length - 1
                  : previous - 1
              );
            }

            if (
              event.key === "Enter" &&
              visible &&
              suggestions[highlighted]
            ) {
              event.preventDefault();
              selectSuggestion(suggestions[highlighted]);
            } else if (event.key === "Enter") {
              setOpen(false);
            }
          }}
        />

        {value && (
          <button
            type="button"
            className="hj-input-clear"
            aria-label={`Clear ${placeholder}`}
            onClick={() => {
              onChange("");
              setHighlighted(-1);
              inputRef.current?.focus();
            }}
          >
            <Icon name="close" size={16} />
          </button>
        )}
      </div>

      {visible && (
        <div className="hj-suggestions">
          <div className="hj-suggestion-heading">
            {heading}
          </div>

          <div
            id={`${id}-list`}
            role="listbox"
            aria-label={heading}
          >
            {suggestions.map((option, index) => (
              <div
                key={option}
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={highlighted === index}
                className={`hj-suggestion ${
                  highlighted === index
                    ? "hj-suggestion-active"
                    : ""
                }`}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setHighlighted(index)}
                onClick={() => selectSuggestion(option)}
              >
                <Icon name={icon} size={17} />

                <span>{option}</span>

                <Icon name="external" size={16} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Jobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");

  const [activeTab, setActiveTab] = useState("All Jobs");

  const [employmentType, setEmploymentType] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [worldwide, setWorldwide] = useState(false);

  const [selectedId, setSelectedId] = useState("");
  const [savedJobs, setSavedJobs] = useState<string[]>([]);

  const [page, setPage] = useState(1);

  const [mobileDetails, setMobileDetails] = useState(false);

  const [applyingJob, setApplyingJob] =
    useState<Job | null>(null);

  const [retry, setRetry] = useState(0);

  const detailsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchJobs() {
      setLoading(true);
      setError("");

      try {
        const { data, error } = await supabase
          .from("hcv_jobs")
          .select(`
            id,
            source,
            job_title,
            employer_name,
            employer_logo,
            job_description,
            job_location,
            job_city,
            job_country,
            job_is_remote,
            job_employment_type,
            job_min_salary,
            job_max_salary,
            job_salary_currency,
            job_salary_period,
            job_apply_link,
            job_posted_at,
            job_expires_at,
            created_at
          `)
          .eq("is_active", true)
          .or(
            `job_expires_at.is.null,job_expires_at.gt.${new Date().toISOString()}`
          )
          .order("job_posted_at", {
            ascending: false,
            nullsFirst: false,
          })
          .order("created_at", {
            ascending: false,
          })
          .limit(500);

        if (error) throw error;

        if (!cancelled) {
          setJobs((data || []) as Job[]);
        }
      } catch (err) {
        console.error("Job loading error", err);

        if (!cancelled) {
          setError("Unable to load jobs. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchJobs();

    return () => {
      cancelled = true;
    };
  }, [retry]);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(SAVED_KEY) || "[]"
      );

      if (Array.isArray(saved)) {
        setSavedJobs(
          saved.filter((item) => typeof item === "string")
        );
      }
    } catch {
      setSavedJobs([]);
    }
  }, []);

  useEffect(() => {
    setPage(1);
    setSelectedId("");
    setMobileDetails(false);
  }, [
    keyword,
    location,
    activeTab,
    employmentType,
    dateFilter,
    worldwide,
  ]);

  const roleSuggestions = useMemo(() => {
    return [
      ...jobRoles,
      ...jobs.map((job) => job.job_title),
      ...jobs.map((job) => job.employer_name || ""),
    ];
  }, [jobs]);

  const locationSuggestions = useMemo(() => {
    return [
      ...locations,
      ...jobs.map((job) => job.job_city || ""),
      ...jobs
        .map((job) => getLocation(job))
        .filter((item) => item.length < 45),
    ];
  }, [jobs]);

  function toggleSave(id: string) {
    const updated = savedJobs.includes(id)
      ? savedJobs.filter((item) => item !== id)
      : [...savedJobs, id];

    setSavedJobs(updated);

    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(updated));
    } catch {
      // Retain bookmarks in memory for this session.
    }

    if (activeTab === "Saved") {
      setPage(1);
      setMobileDetails(false);
    }
  }

  function clearFilters() {
    setKeyword("");
    setLocation("");
    setEmploymentType("");
    setDateFilter("");
    setWorldwide(false);
    setActiveTab("All Jobs");
    setSelectedId("");
    setPage(1);
    setMobileDetails(false);
  }

  function scrollToResults() {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    document.getElementById("hj-results")?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  function selectJob(job: Job) {
    setSelectedId(job.id);

    if (window.innerWidth <= 820) {
      setMobileDetails(true);

      window.requestAnimationFrame(() => {
        detailsRef.current?.focus();
        detailsRef.current?.scrollIntoView({
          block: "start",
        });
      });
    }
  }

  const matchingJobs = useMemo(() => {
    return jobs.filter((job) => {
      const searchText = normalize(
        [
          job.job_title,
          job.employer_name,
          job.job_description,
        ].join(" ")
      );

      const locationText = normalize(
        [
          getLocation(job),
          job.job_location,
          job.job_city,
          job.job_country,
          job.job_country?.toUpperCase() === "AE" ? "UAE" : "",
          job.job_is_remote ? "Remote" : "",
        ].join(" ")
      );

      const words = normalize(keyword)
        .split(" ")
        .filter(Boolean);

      if (!words.every((word) => searchText.includes(word))) {
        return false;
      }

      if (!locationText.includes(normalize(location))) {
        return false;
      }

      const type = normalize(
        job.job_employment_type || ""
      ).replace(/\s/g, "");

      if (employmentType) {
        if (
          employmentType === "contract" &&
          !["contract", "contractor"].includes(type)
        ) {
          return false;
        }

        if (
          employmentType === "intern" &&
          !["intern", "internship"].includes(type)
        ) {
          return false;
        }

        if (
          !["contract", "intern"].includes(employmentType) &&
          type !== employmentType
        ) {
          return false;
        }
      }

      if (dateFilter) {
        if (!job.job_posted_at) return false;

        const timestamp = new Date(job.job_posted_at).getTime();

        if (
          !Number.isFinite(timestamp) ||
          Date.now() - timestamp >
            Number(dateFilter) * 86400000
        ) {
          return false;
        }
      }

      if (
        worldwide &&
        (
          !job.job_is_remote ||
          normalize(job.job_location || "") !== "worldwide"
        )
      ) {
        return false;
      }

      return true;
    });
  }, [
    jobs,
    keyword,
    location,
    employmentType,
    dateFilter,
    worldwide,
  ]);

  const tabCounts: Record<string, number> = {
    "All Jobs": matchingJobs.length,

    Remote: matchingJobs.filter(
      (job) => job.job_is_remote
    ).length,

    "Gulf Jobs": matchingJobs.filter(isGulf).length,

    Saved: matchingJobs.filter((job) =>
      savedJobs.includes(job.id)
    ).length,
  };

  const filteredJobs = matchingJobs.filter((job) => {
    if (activeTab === "Remote") {
      return job.job_is_remote;
    }

    if (activeTab === "Gulf Jobs") {
      return isGulf(job);
    }

    if (activeTab === "Saved") {
      return savedJobs.includes(job.id);
    }

    return true;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredJobs.length / PAGE_SIZE)
  );

  const currentPage = Math.min(page, totalPages);

  const visibleJobs = filteredJobs.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const selectedJob =
    visibleJobs.find((job) => job.id === selectedId) ||
    visibleJobs[0];

  useEffect(() => {
    if (detailsRef.current) {
      detailsRef.current.scrollTop = 0;
    }
  }, [selectedJob?.id]);

  function changePage(next: number) {
    setPage(next);
    setSelectedId("");
    setMobileDetails(false);
    scrollToResults();
  }

  function renderBadges(job: Job) {
    const salary = getSalary(job);

    return (
      <div className="hj-badges">
        {job.job_is_remote && (
          <span className="hj-badge hj-remote">
            <Icon name="globe" size={13} />
            Remote
          </span>
        )}

        {job.job_employment_type && (
          <span className="hj-badge">
            {job.job_employment_type.replace(/_/g, " ")}
          </span>
        )}

        {salary && (
          <span className="hj-badge hj-salary">
            {salary}
          </span>
        )}
      </div>
    );
  }

  function renderDetails(job: Job) {
    const saved = savedJobs.includes(job.id);
    const salary = getSalary(job);
    const validLink = isSafeLink(job.job_apply_link);

    return (
      <article className="hj-detail-content" key={job.id}>
        <div className="hj-company-row">
          <CompanyLogo job={job} />

          <div>
            <strong>
              {job.employer_name || "Company"}
            </strong>

            <div className="hj-muted">
              {getLocation(job)}
            </div>
          </div>
        </div>

        <h2>{job.job_title}</h2>

        {renderBadges(job)}

        <div className="hj-actions">
          {validLink && (
            <button
              type="button"
              className="hj-primary"
              onClick={() => setApplyingJob(job)}
            >
              Apply now
              <Icon name="arrow" size={19} />
            </button>
          )}

          <button
            type="button"
            className={`hj-save-large ${
              saved ? "hj-saved" : ""
            }`}
            onClick={() => toggleSave(job.id)}
            aria-pressed={saved}
          >
            <Icon name="bookmark" filled={saved} />
            {saved ? "Saved" : "Save job"}
          </button>
        </div>

        <div className="hj-source">
          <Icon name="clock" size={15} />

          <span>{getPostedDate(job.job_posted_at)}</span>

          <span>·</span>

          {validLink ? (
            <a
              href={job.job_apply_link}
              target="_blank"
              rel="noopener noreferrer"
            >
              Source: {sources[job.source] || job.source}
            </a>
          ) : (
            <span>{sources[job.source] || job.source}</span>
          )}
        </div>

        <hr />

        <h3>Job details</h3>

        <div className="hj-info-grid">
          <div>
            <small>Location</small>
            <strong>{getLocation(job)}</strong>
          </div>

          <div>
            <small>Employment type</small>

            <strong>
              {job.job_employment_type?.replace(/_/g, " ") ||
                "See original listing"}
            </strong>
          </div>

          <div>
            <small>Work arrangement</small>

            <strong>
              {job.job_is_remote
                ? "Remote"
                : "See original listing"}
            </strong>
          </div>

          {salary && (
            <div>
              <small>Salary</small>
              <strong>{salary}</strong>
            </div>
          )}
        </div>

        {job.job_is_remote && (
          <div className="hj-notice">
            <Icon name="globe" size={19} />

            <span>
              Check location and timezone eligibility before
              applying for this remote position.
            </span>
          </div>
        )}

        <hr />

        <h3>Full job description</h3>

        <div className="hj-description">
          {cleanDescription(job.job_description)}
        </div>

        {validLink && (
          <button
            type="button"
            className="hj-primary hj-bottom-apply"
            onClick={() => setApplyingJob(job)}
          >
            Apply now
            <Icon name="arrow" size={19} />
          </button>
        )}
      </article>
    );
  }

  return (
    <main className="hj-page">
      <style>{styles}</style>

      {/* Animated background and search area */}

      <section className="hj-hero">
        <div className="hj-background" aria-hidden="true">
          <div className="hj-orb hj-orb-one" />
          <div className="hj-orb hj-orb-two" />
          <div className="hj-orb hj-orb-three" />

          <div className="hj-dots" />

          <div className="hj-ring hj-ring-one" />
          <div className="hj-ring hj-ring-two" />
        </div>

        <div className="hj-container hj-hero-inner">
          <div className="hj-topbar">
            <a href="/" className="hj-home">
              <Icon name="home" size={19} />
              Home
            </a>

            <button
              className="hj-top-saved"
              onClick={() => {
                clearFilters();
                setActiveTab("Saved");
                scrollToResults();
              }}
            >
              <Icon name="bookmark" size={18} />

              Saved jobs

              <span>
                {
                  jobs.filter((job) =>
                    savedJobs.includes(job.id)
                  ).length
                }
              </span>
            </button>
          </div>

          <div className="hj-heading">
            <div className="hj-eyebrow">
              <Icon name="sparkle" size={15} />
              HAMMERCV JOBS
            </div>

            <h1>
              Find your next{" "}
              <span>opportunity.</span>
            </h1>

            <p>
              Discover remote careers and job opportunities
              across the Gulf.
            </p>
          </div>

          <form
            className="hj-search"
            onSubmit={(event) => {
              event.preventDefault();

              if (document.activeElement instanceof HTMLElement) {
                document.activeElement.blur();
              }

              setPage(1);
              setMobileDetails(false);
              scrollToResults();
            }}
          >
            <Autocomplete
              id="hj-keyword"
              value={keyword}
              onChange={setKeyword}
              options={roleSuggestions}
              placeholder="Job title, keywords or company"
              icon="search"
              heading="Suggested roles and companies"
            />

            <Autocomplete
              id="hj-location"
              value={location}
              onChange={setLocation}
              options={locationSuggestions}
              placeholder="City, country or remote"
              icon="location"
              heading="Suggested locations"
            />

            <button className="hj-primary hj-search-btn">
              <Icon name="search" size={19} />

              Find jobs
            </button>
          </form>

          <div className="hj-popular">
            <span>Popular searches</span>

            {[
              "Frontend",
              "Software",
              "Marketing",
              "Sales",
              "Writer",
            ].map((item) => (
              <button
                key={item}
                onClick={() => {
                  clearFilters();
                  setKeyword(item);
                }}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main jobs content */}

      <div className="hj-container" id="hj-results">
        <nav className="hj-tabs" aria-label="Job categories">
          {tabs.map((tab) => (
            <button
              key={tab}
              className={activeTab === tab ? "hj-active" : ""}
              aria-pressed={activeTab === tab}
              onClick={() => setActiveTab(tab)}
            >
              {tab === "Remote" && (
                <Icon name="globe" size={17} />
              )}

              {tab === "Saved" && (
                <Icon name="bookmark" size={17} />
              )}

              {tab === "Gulf Jobs" && (
                <Icon name="location" size={17} />
              )}

              {tab === "All Jobs" && (
                <Icon name="briefcase" size={17} />
              )}

              {tab}

              <span>{tabCounts[tab]}</span>
            </button>
          ))}
        </nav>

        <div className="hj-filters">
          <select
            aria-label="Job type"
            value={employmentType}
            onChange={(event) =>
              setEmploymentType(event.target.value)
            }
          >
            <option value="">Job type</option>
            <option value="fulltime">Full-time</option>
            <option value="parttime">Part-time</option>
            <option value="contract">Contract</option>
            <option value="intern">Internship</option>
            <option value="freelance">Freelance</option>
          </select>

          <select
            aria-label="Date posted"
            value={dateFilter}
            onChange={(event) =>
              setDateFilter(event.target.value)
            }
          >
            <option value="">Date posted</option>
            <option value="1">Last 24 hours</option>
            <option value="3">Last 3 days</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
          </select>

          <button
            className={`hj-filter-btn ${
              worldwide ? "hj-filter-active" : ""
            }`}
            aria-pressed={worldwide}
            onClick={() => {
              setWorldwide(!worldwide);

              if (!worldwide) {
                setActiveTab("Remote");
              }
            }}
          >
            <Icon name="globe" size={16} />
            Worldwide remote
          </button>

          <button className="hj-clear" onClick={clearFilters}>
            Clear filters
          </button>
        </div>

        <div className="hj-result-summary">
          <div>
            <h2>
              {activeTab === "All Jobs"
                ? "Explore opportunities"
                : activeTab === "Saved"
                  ? "Your saved jobs"
                  : activeTab === "Remote"
                    ? "Remote opportunities"
                    : "Gulf opportunities"}
            </h2>

            <p aria-live="polite">
              {loading
                ? "Finding opportunities..."
                : `${filteredJobs.length} ${
                    filteredJobs.length === 1 ? "job" : "jobs"
                  } found`}
            </p>
          </div>

          <div className="hj-sort">
            <Icon name="clock" size={16} />
            Newest first
          </div>
        </div>

        {loading ? (
          <div className="hj-loading">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="hj-skeleton" />
            ))}
          </div>
        ) : error ? (
          <section className="hj-empty">
            <h2>Something went wrong</h2>

            <p>{error}</p>

            <button
              className="hj-primary"
              onClick={() => setRetry((value) => value + 1)}
            >
              Try again
            </button>
          </section>
        ) : filteredJobs.length === 0 ? (
          <section className="hj-empty">
            <div className="hj-empty-icon">
              <Icon name="search" size={28} />
            </div>

            <h2>
              {activeTab === "Saved" && !savedJobs.length
                ? "No saved jobs yet"
                : "No matching jobs"}
            </h2>

            <p>
              {activeTab === "Saved" && !savedJobs.length
                ? "Bookmark jobs to revisit them on this device."
                : "Try a different keyword or remove a filter."}
            </p>

            <button
              className="hj-primary"
              onClick={clearFilters}
            >
              Explore all jobs
            </button>
          </section>
        ) : (
          <div
            className={`hj-layout ${
              mobileDetails ? "hj-mobile-open" : ""
            }`}
          >
            <div className="hj-list">
              {visibleJobs.map((job, index) => {
                const saved = savedJobs.includes(job.id);

                return (
                  <article
                    key={job.id}
                    className={`hj-card ${
                      selectedJob?.id === job.id
                        ? "hj-selected"
                        : ""
                    }`}
                    style={{
                      animationDelay: `${index * 35}ms`,
                    }}
                  >
                    <button
                      type="button"
                      className="hj-card-main"
                      onClick={() => selectJob(job)}
                      aria-pressed={selectedJob?.id === job.id}
                    >
                      <div className="hj-company-row">
                        <CompanyLogo job={job} />

                        <div>
                          <div className="hj-company">
                            {job.employer_name || "Company"}
                          </div>

                          <div className="hj-posted">
                            {getPostedDate(job.job_posted_at)}
                          </div>
                        </div>
                      </div>

                      <h3>{job.job_title}</h3>

                      <div className="hj-location">
                        <Icon name="location" size={17} />

                        <span>{getLocation(job)}</span>
                      </div>

                      {renderBadges(job)}
                    </button>

                    <button
                      type="button"
                      className={`hj-bookmark ${
                        saved ? "hj-saved" : ""
                      }`}
                      onClick={() => toggleSave(job.id)}
                      aria-pressed={saved}
                      aria-label={
                        saved
                          ? `Unsave ${job.job_title}`
                          : `Save ${job.job_title}`
                      }
                    >
                      <Icon
                        name="bookmark"
                        size={21}
                        filled={saved}
                      />
                    </button>

                    <div className="hj-card-footer">
                      {isSafeLink(job.job_apply_link) ? (
                        <a
                          href={job.job_apply_link}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {sources[job.source] || job.source}
                        </a>
                      ) : (
                        <span>
                          {sources[job.source] || job.source}
                        </span>
                      )}

                      <button onClick={() => selectJob(job)}>
                        View details
                        <Icon name="arrow" size={16} />
                      </button>
                    </div>
                  </article>
                );
              })}

              {totalPages > 1 && (
                <div className="hj-pagination">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => changePage(currentPage - 1)}
                  >
                    ← Previous
                  </button>

                  <span>
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => changePage(currentPage + 1)}
                  >
                    Next →
                  </button>
                </div>
              )}
            </div>

            {selectedJob && (
              <aside
                className="hj-details"
                ref={detailsRef}
                tabIndex={-1}
              >
                <button
                  className="hj-back"
                  onClick={() => {
                    setMobileDetails(false);

                    window.requestAnimationFrame(() => {
                      document
                        .querySelector<HTMLElement>(
                          ".hj-card.hj-selected .hj-card-main"
                        )
                        ?.focus();
                    });
                  }}
                >
                  <Icon name="back" size={19} />
                  Back to jobs
                </button>

                {renderDetails(selectedJob)}
              </aside>
            )}
          </div>
        )}

        <div className="hj-attribution">
          Job listings provided by{" "}
          <a
            href="https://remotive.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Remotive
          </a>
          ,{" "}
          <a
            href="https://himalayas.app"
            target="_blank"
            rel="noopener noreferrer"
          >
            Himalayas
          </a>{" "}
          and JSearch.
        </div>
      </div>

      {applyingJob && (
        <ApplyJobModal
          key={applyingJob.id}
          job={applyingJob}
          onClose={() => setApplyingJob(null)}
        />
      )}
    </main>
  );
}

const styles = `
.hj-page {
  --blue: #1756c5;
  --blue-dark: #103f99;
  --ink: #14233d;
  --muted: #61718a;
  --line: #e2e8f0;
  --white: #ffffff;

  min-height: 100vh;
  color: var(--ink);
  background: #f7f9fd;
  font-family: Inter, -apple-system, BlinkMacSystemFont,
    "Segoe UI", sans-serif;
  font-size: 15px;
  line-height: 1.55;
}

.hj-page *,
.hj-page *::before,
.hj-page *::after {
  box-sizing: border-box;
}

.hj-page :where(button, input, select) {
  font: inherit;
}

.hj-page :where(button) {
  border: 0;
  background: none;
  cursor: pointer;
  color: inherit;
}

.hj-page button:disabled {
  opacity: .45;
  cursor: not-allowed;
}

.hj-page :where(h1, h2, h3, p) {
  margin: 0;
}

.hj-page :where(a) {
  color: var(--blue);
}

.hj-page button:focus-visible,
.hj-page a:focus-visible,
.hj-page select:focus-visible {
  outline: 3px solid #8bb7ff;
  outline-offset: 4px;
}

/* Wider layout */

.hj-container {
  width: min(1420px, calc(100% - 64px));
  margin-inline: auto;
}

/* Hero background */

.hj-hero {
  position: relative;
  isolation: isolate;
  z-index: 5;
  background: linear-gradient(
    125deg,
    #f3f7ff 0%,
    #ffffff 48%,
    #f4f2ff 100%
  );
  border-bottom: 1px solid #e2e9f7;
  padding-bottom: 38px;
}

.hj-background {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: -1;
}

.hj-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(55px);
  opacity: .48;
  will-change: transform;
}

.hj-orb-one {
  width: 420px;
  height: 420px;
  top: -220px;
  left: -80px;
  background: #b9d6ff;
  animation: hjFloatOne 16s ease-in-out infinite alternate;
}

.hj-orb-two {
  width: 390px;
  height: 390px;
  right: -90px;
  bottom: -190px;
  background: #d9c7ff;
  animation: hjFloatTwo 19s ease-in-out infinite alternate;
}

.hj-orb-three {
  width: 270px;
  height: 270px;
  left: 47%;
  top: -200px;
  background: #c7f1ff;
  animation: hjFloatThree 14s ease-in-out infinite alternate;
}

.hj-dots {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(
    #8da8d5 1px,
    transparent 1px
  );
  background-size: 22px 22px;
  opacity: .2;
  mask-image: linear-gradient(
    to right,
    black,
    transparent 38%,
    transparent 62%,
    black
  );
}

.hj-ring {
  position: absolute;
  border: 1px solid rgba(106, 145, 225, .15);
  border-radius: 50%;
}

.hj-ring-one {
  width: 280px;
  height: 280px;
  left: 4%;
  bottom: -200px;
  animation: hjRing 16s ease-in-out infinite alternate;
}

.hj-ring-two {
  width: 350px;
  height: 350px;
  right: 2%;
  top: -260px;
  animation: hjRing 13s ease-in-out infinite alternate-reverse;
}

.hj-hero-inner {
  position: relative;
}

.hj-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 23px;
}

.hj-home,
.hj-page .hj-top-saved {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  color: #24446f;
  padding: 11px 18px;
  border-radius: 12px;
  border: 1px solid #dce6f5;
  background: rgba(255,255,255,.8);
  backdrop-filter: blur(10px);
  box-shadow: 0 3px 12px rgba(31,67,122,.04);
  transition: transform .25s, box-shadow .25s,
    color .25s, background .25s;
}

.hj-home:hover,
.hj-page .hj-top-saved:hover {
  transform: translateY(-3px);
  color: var(--blue);
  background: white;
  box-shadow: 0 8px 20px rgba(31,67,122,.1);
}

.hj-home svg {
  transition: transform .25s;
}

.hj-home:hover svg {
  transform: translateY(-2px);
}

.hj-top-saved span {
  padding: 2px 8px;
  background: #e6eeff;
  color: var(--blue);
  border-radius: 20px;
  font-size: 12px;
}

.hj-heading {
  text-align: center;
  margin-top: 14px;
  animation: hjEnter .6s ease backwards;
}

.hj-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: #eaf1ff;
  border: 1px solid #dce7ff;
  border-radius: 30px;
  color: var(--blue);
  font-size: 11px;
  font-weight: 750;
  letter-spacing: 1.6px;
  padding: 7px 15px;
}

.hj-eyebrow svg {
  animation: hjSparkle 4s ease-in-out infinite;
}

.hj-heading h1 {
  margin: 15px 0 12px;
  font-size: clamp(34px, 4vw, 54px);
  line-height: 1.15;
  font-weight: 800;
  letter-spacing: -2.2px;
}

.hj-heading h1 span {
  color: var(--blue);
  background: linear-gradient(
    100deg,
    #1756c5,
    #3977eb,
    #7551d9,
    #1756c5
  );
  background-size: 250% auto;
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: hjGradient 10s ease infinite;
}

.hj-heading p {
  font-size: 17px;
  color: var(--muted);
}

/* Search */

.hj-search {
  display: grid;
  grid-template-columns: minmax(0,1.2fr) minmax(0,1fr) auto;
  align-items: center;
  position: relative;
  z-index: 10;
  max-width: 1180px;
  margin: 32px auto 0;
  padding: 9px;
  background: white;
  border: 1px solid #d2dff1;
  border-radius: 18px;
  box-shadow:
    0 12px 38px rgba(35,71,133,.1),
    0 2px 5px rgba(35,71,133,.04);
  transition: border-color .25s, box-shadow .25s;
}

.hj-search:focus-within {
  border-color: #77a3ee;
  box-shadow:
    0 0 0 4px #dce9ff,
    0 12px 35px rgba(35,71,133,.09);
}

.hj-autocomplete {
  position: relative;
  min-width: 0;
}

.hj-autocomplete:focus-within {
  z-index: 20;
}

.hj-input-wrap {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 0 21px;
  color: #64748b;
}

.hj-autocomplete:first-child .hj-input-wrap {
  border-right: 1px solid #dce4f0;
}

.hj-input-wrap:focus-within {
  color: var(--blue);
}

.hj-input-wrap input {
  width: 100%;
  height: 49px;
  min-width: 0;
  font-size: 15px;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--ink);
}

.hj-input-wrap input::placeholder {
  color: #75849a;
}

.hj-page .hj-input-clear {
  flex-shrink: 0;
  width: 25px;
  height: 25px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #edf2f8;
  color: #64748b;
}

.hj-page .hj-input-clear:hover {
  background: #dce7f5;
}

.hj-page .hj-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 15px 29px;
  background: var(--blue);
  color: white;
  font-size: 15px;
  font-weight: 700;
  border-radius: 12px;
  text-decoration: none;
  transition: transform .2s, background .2s, box-shadow .2s;
}

.hj-page .hj-primary:hover {
  background: var(--blue-dark);
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(23,86,197,.22);
}

.hj-page .hj-primary:active {
  transform: scale(.98);
}

.hj-page .hj-search-btn {
  padding: 16px 34px;
}

/* Autocomplete suggestions */

.hj-suggestions {
  position: absolute;
  top: calc(100% + 15px);
  left: 0;
  right: 0;
  z-index: 100;
  background: white;
  border: 1px solid #e0e7f1;
  border-radius: 16px;
  padding: 8px;
  max-height: 350px;
  overflow-y: auto;
  box-shadow: 0 20px 50px rgba(21,42,85,.16);
  animation: hjSuggest .2s ease;
  scrollbar-width: thin;
}

.hj-suggestion-heading {
  padding: 9px 12px;
  font-size: 11px;
  color: #79889f;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.hj-suggestion {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 12px;
  border-radius: 10px;
  color: #43536c;
  font-size: 14px;
  cursor: pointer;
  transition: background .15s, color .15s;
}

.hj-suggestion span {
  flex: 1;
  text-align: left;
  overflow-wrap: anywhere;
}

.hj-suggestion svg:last-child {
  color: #97a8bf;
}

.hj-suggestion:hover,
.hj-suggestion-active {
  color: var(--blue);
  background: #edf4ff;
}

.hj-popular {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  align-items: center;
  justify-content: center;
  margin-top: 21px;
  font-size: 13px;
  color: var(--muted);
}

.hj-popular button {
  color: #315795;
  border: 1px solid #dfe8f6;
  border-radius: 20px;
  padding: 6px 14px;
  background: rgba(255,255,255,.7);
  transition: all .2s;
}

.hj-popular button:hover {
  background: #e7f0ff;
  color: var(--blue);
  transform: translateY(-2px);
}

/* Job categories */

#hj-results {
  scroll-margin-top: 22px;
}

.hj-tabs {
  display: flex;
  gap: 35px;
  overflow-x: auto;
  scrollbar-width: none;
  border-bottom: 1px solid var(--line);
}

.hj-tabs button {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
  color: var(--muted);
  padding: 24px 2px 18px;
  font-weight: 600;
  transition: color .2s;
}

.hj-tabs button span {
  border-radius: 30px;
  padding: 3px 9px;
  background: #e8edf5;
  font-size: 12px;
}

.hj-tabs button.hj-active {
  color: var(--blue);
}

.hj-tabs button.hj-active span {
  background: #dce9ff;
}

.hj-tabs button::after {
  content: "";
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 3px;
  border-radius: 6px;
  background: var(--blue);
  transform: scaleX(0);
  transition: transform .25s;
}

.hj-tabs button.hj-active::after {
  transform: scaleX(1);
}

.hj-filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 11px;
  margin-top: 23px;
}

.hj-filters select,
.hj-filters .hj-filter-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 18px;
  border-radius: 25px;
  background: white;
  border: 1px solid #dce4ef;
  color: #40516a;
  font-size: 14px;
  cursor: pointer;
  transition: border-color .2s, background .2s;
}

.hj-filters select:hover,
.hj-filters .hj-filter-btn:hover {
  border-color: #7ca7ed;
}

.hj-filters .hj-filter-active {
  background: #e7efff;
  border-color: var(--blue);
  color: var(--blue);
}

.hj-page .hj-clear {
  color: var(--blue);
  font-weight: 600;
  font-size: 14px;
  padding: 9px;
}

.hj-page .hj-clear:hover {
  text-decoration: underline;
}

.hj-result-summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 30px 0 20px;
}

.hj-result-summary h2 {
  font-size: 24px;
  font-weight: 750;
  letter-spacing: -.7px;
}

.hj-result-summary p {
  margin-top: 3px;
  color: var(--muted);
  font-size: 14px;
}

.hj-sort {
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--muted);
  font-size: 14px;
}

/* Main two-column layout */

.hj-layout {
  display: grid;
  grid-template-columns: minmax(0,42fr) minmax(0,58fr);
  gap: 28px;
  align-items: start;
}

.hj-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

/* Job cards */

.hj-card {
  position: relative;
  background: white;
  border: 1px solid #e1e7f0;
  border-radius: 18px;
  overflow: hidden;
  transition: transform .25s, border-color .25s,
    box-shadow .25s;
  animation: hjEnter .4s ease backwards;
}

.hj-card:hover {
  transform: translateY(-3px);
  border-color: #a8c3f2;
  box-shadow: 0 12px 28px rgba(33,65,115,.08);
}

.hj-card.hj-selected {
  border-color: #3974de;
  box-shadow:
    0 0 0 1px #3974de,
    0 8px 22px rgba(23,86,197,.06);
}

.hj-card.hj-selected::before {
  content: "";
  position: absolute;
  background: var(--blue);
  width: 4px;
  top: 20%;
  bottom: 20%;
  left: 0;
  border-radius: 0 5px 5px 0;
}

.hj-card-main {
  display: block;
  width: 100%;
  padding: 23px 25px 17px;
  text-align: left;
}

.hj-company-row {
  display: flex;
  align-items: center;
  gap: 13px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.hj-card .hj-company-row {
  padding-right: 45px;
}

.hj-logo {
  width: 48px;
  height: 48px;
  border-radius: 13px;
  background: #edf3ff;
  border: 1px solid #e0e9f8;
  display: grid;
  place-items: center;
  color: var(--blue);
  font-size: 21px;
  font-weight: 800;
  overflow: hidden;
  flex-shrink: 0;
}

.hj-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: white;
  padding: 5px;
}

.hj-company {
  font-size: 15px;
  font-weight: 650;
}

.hj-posted,
.hj-muted {
  font-size: 13px;
  color: var(--muted);
  margin-top: 3px;
}

.hj-card-main h3 {
  font-size: 19px;
  font-weight: 700;
  letter-spacing: -.4px;
  line-height: 1.4;
  margin: 16px 0 8px;
  color: var(--ink);
  overflow-wrap: anywhere;
  transition: color .2s;
}

.hj-card:hover h3,
.hj-card.hj-selected h3 {
  color: var(--blue);
}

.hj-location {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  color: #5d6e86;
  font-size: 14px;
  overflow-wrap: anywhere;
}

.hj-location svg {
  margin-top: 2px;
}

.hj-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 15px;
}

.hj-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: #f0f3f7;
  color: #475569;
  border-radius: 7px;
  padding: 6px 11px;
  font-size: 12px;
  font-weight: 600;
  text-transform: capitalize;
}

.hj-remote {
  color: #087747;
  background: #e1f7eb;
}

.hj-salary {
  color: #2451a6;
  background: #eaf1ff;
}

.hj-page .hj-bookmark {
  position: absolute;
  display: grid;
  place-items: center;
  top: 23px;
  right: 21px;
  width: 39px;
  height: 39px;
  border-radius: 11px;
  color: #70829b;
  transition: all .2s;
}

.hj-page .hj-bookmark:hover {
  color: var(--blue);
  background: #edf4ff;
  transform: scale(1.1);
}

.hj-page .hj-saved {
  color: var(--blue);
  background: #eaf1ff;
}

.hj-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 25px;
  padding: 14px 0;
  border-top: 1px solid #edf1f6;
  font-size: 13px;
}

.hj-card-footer a {
  text-decoration: none;
  color: var(--muted);
}

.hj-card-footer a:hover {
  text-decoration: underline;
}

.hj-card-footer button {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  color: var(--blue);
  padding: 4px 0;
}

.hj-card-footer button svg {
  transition: transform .2s;
}

.hj-card-footer button:hover svg {
  transform: translateX(4px);
}

/* Job details */

.hj-details {
  position: sticky;
  top: 24px;
  background: white;
  border: 1px solid #e1e7f0;
  border-radius: 20px;
  max-height: calc(100vh - 48px);
  min-width: 0;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #d4dfef transparent;
  outline: none;
  box-shadow: 0 5px 20px rgba(35,67,110,.035);
}

.hj-detail-content {
  padding: 34px;
  animation: hjSlide .3s ease;
  overflow-wrap: anywhere;
}

.hj-detail-content .hj-logo {
  width: 56px;
  height: 56px;
  border-radius: 15px;
}

.hj-detail-content h2 {
  font-size: 28px;
  font-weight: 750;
  line-height: 1.3;
  letter-spacing: -.9px;
  margin-top: 23px;
}

.hj-detail-content h3 {
  font-size: 19px;
  font-weight: 700;
  margin-bottom: 16px;
}

.hj-actions {
  display: flex;
  align-items: stretch;
  gap: 13px;
  margin-top: 25px;
  flex-wrap: wrap;
}

.hj-page .hj-save-large {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  justify-content: center;
  padding: 13px 21px;
  border: 1px solid #d8e1ed;
  border-radius: 12px;
  font-weight: 600;
  transition: all .2s;
}

.hj-page .hj-save-large:hover {
  background: #edf4ff;
  border-color: #99b9ed;
}

.hj-source {
  display: flex;
  gap: 7px;
  align-items: center;
  flex-wrap: wrap;
  font-size: 13px;
  color: var(--muted);
  margin-top: 17px;
}

.hj-source a {
  text-decoration: none;
}

.hj-source a:hover {
  text-decoration: underline;
}

.hj-details hr {
  border: 0;
  border-top: 1px solid var(--line);
  margin: 28px 0;
}

.hj-info-grid {
  display: grid;
  grid-template-columns: repeat(2,minmax(0,1fr));
  gap: 20px;
}

.hj-info-grid small {
  display: block;
  color: var(--muted);
  font-size: 13px;
  margin-bottom: 5px;
}

.hj-info-grid strong {
  font-size: 14px;
  font-weight: 600;
}

.hj-notice {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: 22px;
  padding: 15px 18px;
  color: #31578e;
  background: #eef5ff;
  border-radius: 12px;
  font-size: 13px;
  line-height: 1.6;
}

.hj-description {
  color: #40516a;
  white-space: pre-line;
  font-size: 15px;
  line-height: 1.9;
}

.hj-bottom-apply {
  margin-top: 28px;
}

.hj-back {
  display: none;
}

/* Pagination */

.hj-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 18px 0;
  font-size: 14px;
  color: var(--muted);
}

.hj-pagination button {
  padding: 11px 16px;
  border-radius: 10px;
  background: white;
  border: 1px solid var(--line);
  color: var(--blue);
  font-weight: 600;
  transition: all .2s;
}

.hj-pagination button:hover:not(:disabled) {
  border-color: var(--blue);
  transform: translateY(-2px);
}

/* Empty and loading states */

.hj-empty {
  padding: 75px 20px;
  text-align: center;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: white;
  animation: hjEnter .35s ease;
}

.hj-empty-icon {
  display: grid;
  place-items: center;
  width: 66px;
  height: 66px;
  border-radius: 50%;
  background: #eaf1ff;
  color: var(--blue);
  margin: 0 auto 20px;
}

.hj-empty h2 {
  font-size: 24px;
  margin-bottom: 9px;
}

.hj-empty p {
  color: var(--muted);
  margin-bottom: 24px;
}

.hj-loading {
  display: grid;
  gap: 16px;
}

.hj-skeleton {
  height: 190px;
  border-radius: 18px;
  background: linear-gradient(
    90deg,
    #e9eff8 25%,
    #f8faff 50%,
    #e9eff8 75%
  );
  background-size: 200% 100%;
  animation: hjShimmer 1.5s infinite linear;
}

.hj-attribution {
  padding: 36px 0 48px;
  text-align: center;
  font-size: 13px;
  color: var(--muted);
}

/* Animations */

@keyframes hjEnter {
  from {
    opacity: 0;
    transform: translateY(15px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes hjSlide {
  from {
    opacity: 0;
    transform: translateX(15px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes hjSuggest {
  from {
    opacity: 0;
    transform: translateY(-8px) scale(.99);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes hjFloatOne {
  from {
    transform: translate3d(0,0,0) scale(1);
  }

  to {
    transform: translate3d(125px,65px,0) scale(1.12);
  }
}

@keyframes hjFloatTwo {
  from {
    transform: translate3d(0,0,0) scale(1);
  }

  to {
    transform: translate3d(-110px,-85px,0) scale(1.15);
  }
}

@keyframes hjFloatThree {
  from {
    transform: translate3d(-40px,0,0);
  }

  to {
    transform: translate3d(65px,80px,0);
  }
}

@keyframes hjGradient {
  0%, 100% {
    background-position: 0% 50%;
  }

  50% {
    background-position: 100% 50%;
  }
}

@keyframes hjSparkle {
  0%, 100% {
    transform: rotate(0deg) scale(1);
  }

  50% {
    transform: rotate(30deg) scale(1.18);
  }
}

@keyframes hjRing {
  from {
    transform: translateY(0) scale(1);
  }

  to {
    transform: translateY(25px) scale(1.15);
  }
}

@keyframes hjShimmer {
  from {
    background-position: 200% 0;
  }

  to {
    background-position: -200% 0;
  }
}

/* Tablet */

@media (max-width: 1100px) {
  .hj-container {
    width: calc(100% - 40px);
  }

  .hj-layout {
    gap: 20px;
  }

  .hj-detail-content {
    padding: 25px;
  }

  .hj-heading h1 {
    font-size: 43px;
  }

  .hj-search {
    max-width: 960px;
  }
}

/* Mobile */

@media (max-width: 820px) {
  .hj-container {
    width: calc(100% - 30px);
  }

  .hj-hero {
    padding-bottom: 28px;
  }

  .hj-topbar {
    padding-top: 16px;
  }

  .hj-home,
  .hj-page .hj-top-saved {
    font-size: 13px;
    padding: 9px 13px;
    gap: 7px;
  }

  .hj-heading {
    margin-top: 27px;
  }

  .hj-heading h1 {
    font-size: 35px;
    letter-spacing: -1.3px;
  }

  .hj-heading p {
    font-size: 14px;
    padding-inline: 10px;
  }

  .hj-search {
    grid-template-columns: minmax(0,1fr);
    padding: 10px;
    gap: 5px;
    margin-top: 25px;
    border-radius: 16px;
  }

  .hj-input-wrap {
    padding: 0 11px;
  }

  .hj-autocomplete:first-child .hj-input-wrap {
    border-right: none;
    border-bottom: 1px solid var(--line);
  }

  .hj-input-wrap input {
    font-size: 16px;
    height: 48px;
  }

  .hj-suggestions {
    max-height: 260px;
    top: calc(100% + 5px);
    left: -4px;
    right: -4px;
  }

  .hj-page .hj-search-btn {
    width: 100%;
    padding: 14px;
  }

  .hj-popular {
    gap: 7px;
    margin-top: 17px;
  }

  .hj-popular > span {
    display: none;
  }

  .hj-popular button {
    font-size: 12px;
    padding: 6px 11px;
  }

  .hj-orb {
    filter: blur(40px);
  }

  .hj-orb-one,
  .hj-orb-two {
    width: 290px;
    height: 290px;
  }

  .hj-tabs {
    gap: 23px;
  }

  .hj-tabs button {
    font-size: 14px;
    padding: 19px 0 15px;
    gap: 6px;
  }

  .hj-tabs button span {
    padding: 2px 7px;
  }

  .hj-filters {
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: none;
    padding-bottom: 7px;
    margin-top: 17px;
  }

  .hj-filters > * {
    white-space: nowrap;
    flex-shrink: 0;
  }

  .hj-filters select,
  .hj-filters .hj-filter-btn {
    font-size: 13px;
    padding: 10px 14px;
  }

  .hj-result-summary {
    margin: 20px 0 16px;
  }

  .hj-result-summary h2 {
    font-size: 20px;
  }

  .hj-sort {
    font-size: 12px;
  }

  .hj-layout {
    display: block;
  }

  .hj-card.hj-selected {
    border-color: #e1e7f0;
    box-shadow: none;
  }

  .hj-card.hj-selected::before {
    display: none;
  }

  .hj-card.hj-selected h3 {
    color: var(--ink);
  }

  .hj-card-main {
    padding: 19px;
  }

  .hj-card-main h3 {
    font-size: 18px;
  }

  .hj-card-footer {
    margin: 0 19px;
  }

  .hj-page .hj-bookmark {
    top: 17px;
    right: 15px;
  }

  .hj-details {
    display: none;
    position: static;
    max-height: none;
    scroll-margin-top: 15px;
  }

  .hj-mobile-open .hj-details {
    display: block;
  }

  .hj-mobile-open .hj-list {
    display: none;
  }

  .hj-detail-content {
    padding: 21px;
  }

  .hj-detail-content h2 {
    font-size: 24px;
  }

  .hj-page .hj-back {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    text-align: left;
    padding: 17px 21px;
    border-bottom: 1px solid var(--line);
    color: var(--blue);
    font-weight: 600;
  }

  .hj-actions .hj-primary {
    flex: 1;
    padding: 14px 16px;
  }

  .hj-page .hj-save-large {
    padding: 12px 15px;
  }

  .hj-description {
    font-size: 15px;
    line-height: 1.8;
  }

  .hj-pagination {
    font-size: 13px;
  }

  .hj-pagination button {
    padding: 10px 12px;
  }

  .hj-empty {
    padding: 55px 18px;
  }
}

@media (max-width: 420px) {
  .hj-heading h1 {
    font-size: 31px;
  }

  .hj-info-grid {
    grid-template-columns: 1fr;
  }

  .hj-result-summary h2 {
    font-size: 18px;
  }

  .hj-sort {
    font-size: 11px;
  }

  .hj-top-saved span {
    font-size: 11px;
  }

  .hj-tabs {
    gap: 20px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hj-page *,
  .hj-page *::before,
  .hj-page *::after {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }
}
`;