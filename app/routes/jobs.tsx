import { useEffect, useState } from "react";
import { supabase } from "~/lib/supabase";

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
  OM: "Oman",
  BH: "Bahrain",
};

const sourceNames: Record<string, string> = {
  jsearch: "JSearch",
  remotive: "Remotive",
  himalayas: "Himalayas",
};

const tabs = ["All Jobs", "Remote", "Gulf Jobs", "Saved"];

const PAGE_SIZE = 10;

function getLocation(job: Job) {
  const country = job.job_country?.toUpperCase() || "";

  if (job.job_is_remote) {
    return job.job_location || "Remote";
  }

  const rawLocation = job.job_city ||
    job.job_location?.split("•")[0]?.trim() ||
    "";

  const city =
    rawLocation === "دبي" ? "Dubai" : rawLocation;

  const countryName = gulfCountries[country] || country;

  if (city && countryName) {
    return city.toLowerCase().includes(countryName.toLowerCase())
      ? city
      : `${city}, ${countryName}`;
  }

  return city || countryName || "Location unavailable";
}

function getSalary(job: Job) {
  const min = job.job_min_salary;
  const max = job.job_max_salary;

  if (min == null && max == null) return "";

  const currency = job.job_salary_currency || "";
  const period = job.job_salary_period || "";

  const format = (value: number) =>
    Number(value).toLocaleString("en-US");

  const amount =
    min != null && max != null
      ? `${format(min)} – ${format(max)}`
      : min != null
        ? `From ${format(min)}`
        : `Up to ${format(max!)}`;

  return `${currency} ${amount} ${period ? `/ ${period}` : ""}`;
}

function getPostedDate(value: string | null) {
  if (!value) return "Date unavailable";

  const time = new Date(value).getTime();

  if (!Number.isFinite(time)) return "Date unavailable";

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

function CompanyLogo({ job }: { job: Job }) {
  const [failed, setFailed] = useState(false);

  const initial = job.employer_name?.charAt(0).toUpperCase() || "H";

  return (
    <div className="hc-logo">
      {job.employer_logo?.startsWith("https://") && !failed ? (
        <img
          src={job.employer_logo}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <span>{initial}</span>
      )}
    </div>
  );
}

function Bookmark({ filled }: { filled: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="M16 16l5 5" />
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1116 0z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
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

  const [retry, setRetry] = useState(0);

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
        console.error("Unable to load jobs", err);

        if (!cancelled) {
          setError("We couldn't load jobs right now.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchJobs();

    return () => {
      cancelled = true;
    };
  }, [retry]);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("hammercv-saved-jobs") || "[]"
      );

      if (Array.isArray(saved)) {
        setSavedJobs(
          saved.filter((id) => typeof id === "string")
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

  function toggleSave(id: string) {
    const updated = savedJobs.includes(id)
      ? savedJobs.filter((item) => item !== id)
      : [...savedJobs, id];

    setSavedJobs(updated);

    try {
      localStorage.setItem(
        "hammercv-saved-jobs",
        JSON.stringify(updated)
      );
    } catch {
      // Saved for this session if local storage is unavailable.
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
    setPage(1);
    setSelectedId("");
    setMobileDetails(false);
  }

  function isGulf(job: Job) {
    return Object.prototype.hasOwnProperty.call(
      gulfCountries,
      job.job_country?.toUpperCase() || ""
    );
  }

  function normalizeType(type: string | null) {
    return (type || "")
      .toLowerCase()
      .replace(/[\s_-]/g, "");
  }

  const matchingJobs = jobs.filter((job) => {
    const searchText = [
      job.job_title,
      job.employer_name,
      job.job_description,
    ]
      .join(" ")
      .toLowerCase();

    const locationText = [
      getLocation(job),
      job.job_location,
      job.job_city,
      job.job_country,
      job.job_country === "AE" ? "UAE" : "",
      job.job_is_remote ? "Remote" : "",
    ]
      .join(" ")
      .toLowerCase();

    const words = keyword
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    if (!words.every((word) => searchText.includes(word))) {
      return false;
    }

    if (!locationText.includes(location.trim().toLowerCase())) {
      return false;
    }

    if (
      employmentType &&
      normalizeType(job.job_employment_type) !== employmentType
    ) {
      return false;
    }

    if (dateFilter) {
      if (!job.job_posted_at) return false;

      const posted = new Date(job.job_posted_at).getTime();

      if (
        !Number.isFinite(posted) ||
        Date.now() - posted > Number(dateFilter) * 86400000
      ) {
        return false;
      }
    }

    if (
      worldwide &&
      (!job.job_is_remote ||
        job.job_location?.trim().toLowerCase() !== "worldwide")
    ) {
      return false;
    }

    return true;
  });

  const tabCounts: Record<string, number> = {
    "All Jobs": matchingJobs.length,
    Remote: matchingJobs.filter((job) => job.job_is_remote).length,
    "Gulf Jobs": matchingJobs.filter(isGulf).length,
    Saved: matchingJobs.filter((job) =>
      savedJobs.includes(job.id)
    ).length,
  };

  const filteredJobs = matchingJobs.filter((job) => {
    if (activeTab === "Remote") return job.job_is_remote;
    if (activeTab === "Gulf Jobs") return isGulf(job);
    if (activeTab === "Saved") return savedJobs.includes(job.id);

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

  function selectJob(job: Job) {
    setSelectedId(job.id);

    if (window.innerWidth <= 800) {
      setMobileDetails(true);

      window.setTimeout(() => {
        document.getElementById("hc-details")?.focus();
      }, 50);
    }
  }

  function changePage(nextPage: number) {
    setPage(nextPage);
    setSelectedId("");
    setMobileDetails(false);

    document.getElementById("hc-results")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function renderJobDetails(job: Job) {
    const saved = savedJobs.includes(job.id);
    const salary = getSalary(job);
    const safeApply = isSafeLink(job.job_apply_link);

    return (
      <article
        className="hc-details-content"
        key={job.id}
      >
        <div className="hc-company-row">
          <CompanyLogo job={job} />

          <div>
            <strong>
              {job.employer_name || "Company"}
            </strong>

            <div className="hc-muted">
              {getLocation(job)}
            </div>
          </div>
        </div>

        <h2>{job.job_title}</h2>

        <div className="hc-badges">
          {job.job_is_remote && (
            <span className="hc-badge hc-remote">
              Remote
            </span>
          )}

          {job.job_employment_type && (
            <span className="hc-badge">
              {job.job_employment_type.replace(/_/g, " ")}
            </span>
          )}

          {salary && (
            <span className="hc-badge hc-salary">
              {salary}
            </span>
          )}
        </div>

        <div className="hc-actions">
          {safeApply && (
            <a
              className="hc-primary hc-apply"
              href={job.job_apply_link}
              target="_blank"
              rel="noopener noreferrer"
            >
              Apply now
              <span aria-hidden="true">↗</span>
            </a>
          )}

          <button
            className={`hc-save-large ${saved ? "hc-saved" : ""}`}
            onClick={() => toggleSave(job.id)}
            aria-pressed={saved}
          >
            <Bookmark filled={saved} />
            {saved ? "Saved" : "Save job"}
          </button>
        </div>

        <div className="hc-source">
          {getPostedDate(job.job_posted_at)}

          <span> · </span>

          {safeApply ? (
            <a
              href={job.job_apply_link}
              target="_blank"
              rel="noopener noreferrer"
            >
              Source: {sourceNames[job.source] || job.source}
            </a>
          ) : (
            <span>{sourceNames[job.source] || job.source}</span>
          )}
        </div>

        <hr />

        <h3>Job details</h3>

        <div className="hc-info-grid">
          <div>
            <small>Location</small>
            <strong>{getLocation(job)}</strong>
          </div>

          <div>
            <small>Employment type</small>
            <strong>
              {job.job_employment_type?.replace(/_/g, " ") ||
                "See job listing"}
            </strong>
          </div>

          <div>
            <small>Work arrangement</small>
            <strong>
              {job.job_is_remote
                ? "Remote"
                : "See job listing"}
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
          <div className="hc-notice">
            Check the employer's location and timezone
            requirements before applying.
          </div>
        )}

        <hr />

        <h3>Full job description</h3>

        <div className="hc-description">
          {job.job_description
            ?.replace(/<[^>]*>/g, " ")
            .replace(/&amp;/g, "&")
            .replace(/&nbsp;/g, " ")
            .replace(/&#39;/g, "'")
            .replace(/&quot;/g, '"') ||
            "Open the original listing to view the full job description."}
        </div>

        {safeApply && (
          <a
            className="hc-primary hc-apply hc-bottom-apply"
            href={job.job_apply_link}
            target="_blank"
            rel="noopener noreferrer"
          >
            Apply now ↗
          </a>
        )}
      </article>
    );
  }

  return (
    <main className="hc-jobs">
      <style>{styles}</style>

      <section className="hc-hero">
        <div className="hc-container">
          <div className="hc-heading">
            <span className="hc-eyebrow">
              HAMMERCV JOBS
            </span>

            <h1>
              Find your next <em>opportunity.</em>
            </h1>

            <p>
              Discover remote careers and jobs across the Gulf.
            </p>
          </div>

          <form
            className="hc-search"
            onSubmit={(event) => {
              event.preventDefault();

              document
                .getElementById("hc-results")
                ?.scrollIntoView({
                  behavior: "smooth",
                });
            }}
          >
            <label className="hc-search-field">
              <SearchIcon />

              <input
                type="search"
                placeholder="Job title, keywords or company"
                aria-label="Job title, keywords or company"
                value={keyword}
                onChange={(event) =>
                  setKeyword(event.target.value)
                }
              />
            </label>

            <label className="hc-search-field">
              <LocationIcon />

              <input
                type="search"
                placeholder="City, country or remote"
                aria-label="Location"
                value={location}
                onChange={(event) =>
                  setLocation(event.target.value)
                }
              />
            </label>

            <button className="hc-primary" type="submit">
              Find jobs
            </button>
          </form>

          <div className="hc-popular">
            <span>Try searching</span>

            {["Software", "Marketing", "Sales", "Writer"].map(
              (item) => (
                <button
                  key={item}
                  onClick={() => {
                    clearFilters();
                    setKeyword(item);
                  }}
                >
                  {item}
                </button>
              )
            )}
          </div>
        </div>
      </section>

      <div className="hc-container" id="hc-results">
        <nav className="hc-tabs" aria-label="Job categories">
          {tabs.map((tab) => (
            <button
              key={tab}
              className={activeTab === tab ? "hc-active" : ""}
              aria-pressed={activeTab === tab}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
              <span>{tabCounts[tab]}</span>
            </button>
          ))}
        </nav>

        <div className="hc-filters">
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
            <option value="contractor">Contractor</option>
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
            className={`hc-filter-button ${
              worldwide ? "hc-filter-active" : ""
            }`}
            aria-pressed={worldwide}
            onClick={() => setWorldwide(!worldwide)}
          >
            Worldwide remote
          </button>

          <button className="hc-clear" onClick={clearFilters}>
            Clear filters
          </button>
        </div>

        <div className="hc-result-summary" aria-live="polite">
          <div>
            <h2>
              {activeTab === "All Jobs"
                ? "Explore jobs"
                : activeTab === "Saved"
                  ? "Saved jobs"
                  : activeTab}
            </h2>

            <p>
              {loading
                ? "Finding opportunities..."
                : `${filteredJobs.length} jobs found`}
            </p>
          </div>

          <span>Newest first</span>
        </div>

        {loading ? (
          <div className="hc-loading">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="hc-skeleton" />
            ))}
          </div>
        ) : error ? (
          <section className="hc-empty">
            <h2>Something went wrong</h2>
            <p>{error}</p>

            <button
              className="hc-primary"
              onClick={() => setRetry((value) => value + 1)}
            >
              Try again
            </button>
          </section>
        ) : filteredJobs.length === 0 ? (
          <section className="hc-empty">
            <div className="hc-empty-icon">
              <SearchIcon />
            </div>

            <h2>
              {activeTab === "Saved" && savedJobs.length === 0
                ? "No saved jobs yet"
                : "No matching jobs"}
            </h2>

            <p>
              {activeTab === "Saved" && savedJobs.length === 0
                ? "Use the bookmark icon to save jobs on this device."
                : "Try another keyword or remove a filter."}
            </p>

            <button className="hc-primary" onClick={clearFilters}>
              Explore all jobs
            </button>
          </section>
        ) : (
          <div
            className={`hc-layout ${
              mobileDetails ? "hc-show-details" : ""
            }`}
          >
            <div className="hc-list">
              {visibleJobs.map((job, index) => {
                const saved = savedJobs.includes(job.id);
                const salary = getSalary(job);

                return (
                  <article
                    key={job.id}
                    className={`hc-card ${
                      selectedJob?.id === job.id
                        ? "hc-selected"
                        : ""
                    }`}
                    style={{
                      animationDelay: `${index * 35}ms`,
                    }}
                  >
                    <button
                      className="hc-card-main"
                      onClick={() => selectJob(job)}
                      aria-pressed={selectedJob?.id === job.id}
                    >
                      <div className="hc-company-row">
                        <CompanyLogo job={job} />

                        <div>
                          <div className="hc-company">
                            {job.employer_name || "Company"}
                          </div>

                          <div className="hc-posted">
                            {getPostedDate(job.job_posted_at)}
                          </div>
                        </div>
                      </div>

                      <h3>{job.job_title}</h3>

                      <div className="hc-location">
                        <LocationIcon />
                        <span>{getLocation(job)}</span>
                      </div>

                      <div className="hc-badges">
                        {job.job_is_remote && (
                          <span className="hc-badge hc-remote">
                            Remote
                          </span>
                        )}

                        {job.job_employment_type && (
                          <span className="hc-badge">
                            {job.job_employment_type.replace(
                              /_/g,
                              " "
                            )}
                          </span>
                        )}

                        {salary && (
                          <span className="hc-badge hc-salary">
                            {salary}
                          </span>
                        )}
                      </div>
                    </button>

                    <button
                      className={`hc-bookmark ${
                        saved ? "hc-saved" : ""
                      }`}
                      onClick={() => toggleSave(job.id)}
                      aria-label={
                        saved
                          ? `Unsave ${job.job_title}`
                          : `Save ${job.job_title}`
                      }
                      aria-pressed={saved}
                    >
                      <Bookmark filled={saved} />
                    </button>

                    <div className="hc-card-footer">
                      {isSafeLink(job.job_apply_link) ? (
                        <a
                          href={job.job_apply_link}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {sourceNames[job.source] || job.source}
                        </a>
                      ) : (
                        <span>{sourceNames[job.source] || job.source}</span>
                      )}

                      <button onClick={() => selectJob(job)}>
                        View details →
                      </button>
                    </div>
                  </article>
                );
              })}

              {totalPages > 1 && (
                <div className="hc-pagination">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => changePage(currentPage - 1)}
                  >
                    ← Previous
                  </button>

                  <span>
                    {currentPage} / {totalPages}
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
                className="hc-details"
                id="hc-details"
                tabIndex={-1}
              >
                <button
                  className="hc-back"
                  onClick={() => setMobileDetails(false)}
                >
                  ← Back to jobs
                </button>

                {renderJobDetails(selectedJob)}
              </aside>
            )}
          </div>
        )}

        <div className="hc-attribution">
          Job listings provided by{" "}
          <a href="https://remotive.com" target="_blank" rel="noreferrer">
            Remotive
          </a>
          ,{" "}
          <a href="https://himalayas.app" target="_blank" rel="noreferrer">
            Himalayas
          </a>{" "}
          and JSearch.
        </div>
      </div>
    </main>
  );
}

const styles = `
.hc-jobs {
  --blue: #1756c5;
  --blue-dark: #103f99;
  --ink: #14243b;
  --muted: #64748b;
  --line: #e2e8f0;
  --surface: #ffffff;
  min-height: 100vh;
  background: #f7f9fc;
  color: var(--ink);
  font-family: Inter, -apple-system, BlinkMacSystemFont,
    "Segoe UI", sans-serif;
  font-size: 15px;
  line-height: 1.55;
}

.hc-jobs *,
.hc-jobs *::before,
.hc-jobs *::after {
  box-sizing: border-box;
}

.hc-jobs button,
.hc-jobs input,
.hc-jobs select {
  font: inherit;
}

.hc-jobs button {
  cursor: pointer;
  border: none;
  background: none;
  color: inherit;
}

.hc-jobs button:disabled {
  cursor: not-allowed;
  opacity: .4;
}

.hc-jobs button:focus-visible,
.hc-jobs a:focus-visible,
.hc-jobs select:focus-visible {
  outline: 3px solid #85b5ff;
  outline-offset: 4px;
}

.hc-jobs a {
  color: var(--blue);
}

.hc-jobs h1,
.hc-jobs h2,
.hc-jobs h3,
.hc-jobs p {
  margin: 0;
}

.hc-container {
  width: min(1160px, calc(100% - 40px));
  margin: auto;
}

.hc-hero {
  background:
    radial-gradient(
      ellipse at 15% 0%,
      #e7f0ff 0%,
      transparent 55%
    ),
    radial-gradient(
      ellipse at 95% 90%,
      #edf4ff 0%,
      transparent 50%
    ),
    #fff;
  padding: 54px 0 35px;
  border-bottom: 1px solid var(--line);
}

.hc-heading {
  text-align: center;
  animation: hcEnter .5s ease both;
}

.hc-eyebrow {
  color: var(--blue);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 2.5px;
}

.hc-heading h1 {
  margin: 9px 0 10px;
  font-size: clamp(30px, 4vw, 46px);
  font-weight: 800;
  letter-spacing: -1.7px;
  line-height: 1.17;
}

.hc-heading em {
  color: var(--blue);
  font-style: normal;
}

.hc-heading p {
  font-size: 16px;
  color: var(--muted);
}

.hc-search {
  display: grid;
  grid-template-columns: 1.2fr 1fr auto;
  align-items: center;
  max-width: 970px;
  margin: 30px auto 0;
  padding: 8px;
  background: white;
  border: 1px solid #cfdaeb;
  border-radius: 16px;
  box-shadow: 0 8px 30px rgba(29, 61, 110, .08);
  transition: border-color .2s, box-shadow .2s;
  animation: hcEnter .55s .1s ease both;
}

.hc-search:focus-within {
  border-color: var(--blue);
  box-shadow: 0 0 0 4px #e0ebff;
}

.hc-search-field {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 20px;
  min-width: 0;
  color: #52637b;
}

.hc-search-field:first-child {
  border-right: 1px solid var(--line);
}

.hc-search-field svg {
  flex-shrink: 0;
}

.hc-search-field input {
  border: none;
  outline: none;
  background: transparent;
  width: 100%;
  min-width: 0;
  height: 46px;
  color: var(--ink);
}

.hc-search-field input::placeholder {
  color: #718096;
}

.hc-jobs .hc-primary {
  background: var(--blue);
  color: #fff;
  padding: 14px 28px;
  border-radius: 11px;
  font-weight: 700;
  text-decoration: none;
  text-align: center;
  transition: background .2s, transform .2s, box-shadow .2s;
}

.hc-jobs .hc-primary:hover {
  background: var(--blue-dark);
  transform: translateY(-2px);
  box-shadow: 0 6px 15px #1756c530;
}

.hc-jobs .hc-primary:active {
  transform: scale(.98);
}

.hc-popular {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 19px;
  align-items: center;
  font-size: 13px;
  color: var(--muted);
}

.hc-popular button {
  color: var(--blue);
  padding: 3px 6px;
  font-weight: 500;
}

.hc-popular button:hover {
  text-decoration: underline;
}

#hc-results {
  scroll-margin-top: 90px;
}

.hc-tabs {
  display: flex;
  gap: 32px;
  border-bottom: 1px solid var(--line);
  overflow-x: auto;
  scrollbar-width: none;
}

.hc-tabs button {
  position: relative;
  padding: 22px 2px 17px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: var(--muted);
  white-space: nowrap;
  transition: color .2s;
}

.hc-tabs button span {
  background: #e9edf3;
  padding: 2px 8px;
  border-radius: 20px;
  font-size: 12px;
}

.hc-tabs button.hc-active {
  color: var(--blue);
}

.hc-tabs button.hc-active span {
  background: #e0ebff;
}

.hc-tabs button::after {
  content: "";
  position: absolute;
  height: 3px;
  bottom: 0;
  left: 0;
  width: 100%;
  background: var(--blue);
  border-radius: 4px;
  transform: scaleX(0);
  transition: transform .25s ease;
}

.hc-tabs button.hc-active::after {
  transform: scaleX(1);
}

.hc-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  margin-top: 22px;
}

.hc-filters select,
.hc-filters .hc-filter-button {
  background: white;
  border: 1px solid #dce3ed;
  border-radius: 25px;
  color: #36465d;
  font-size: 14px;
  padding: 10px 17px;
  cursor: pointer;
  transition: all .2s;
}

.hc-filters select:hover,
.hc-filters .hc-filter-button:hover {
  border-color: var(--blue);
}

.hc-filters .hc-filter-active {
  background: #eaf1ff;
  border-color: var(--blue);
  color: var(--blue);
}

.hc-filters .hc-clear {
  color: var(--blue);
  font-size: 14px;
  font-weight: 600;
  padding: 10px;
}

.hc-result-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 28px 0 18px;
}

.hc-result-summary h2 {
  font-size: 22px;
  font-weight: 750;
  letter-spacing: -.5px;
}

.hc-result-summary p,
.hc-result-summary > span {
  color: var(--muted);
  font-size: 14px;
}

.hc-layout {
  display: grid;
  grid-template-columns: minmax(0, 43fr) minmax(0, 57fr);
  gap: 23px;
  align-items: start;
}

.hc-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.hc-card {
  position: relative;
  background: white;
  border: 1px solid var(--line);
  border-radius: 16px;
  transition: border-color .2s, box-shadow .2s, transform .2s;
  animation: hcEnter .35s ease backwards;
  overflow: hidden;
}

.hc-card:hover {
  border-color: #93b4ed;
  box-shadow: 0 8px 22px rgba(30, 64, 114, .07);
  transform: translateY(-2px);
}

.hc-card.hc-selected {
  border-color: var(--blue);
  box-shadow: 0 0 0 1px var(--blue);
}

.hc-card-main {
  width: 100%;
  padding: 21px 22px 15px;
  text-align: left;
  display: block;
}

.hc-company-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.hc-card .hc-company-row {
  padding-right: 44px;
}

.hc-logo {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: #edf3ff;
  color: var(--blue);
  border: 1px solid #e2e9f5;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  overflow: hidden;
  font-size: 20px;
  font-weight: 800;
}

.hc-logo img {
  padding: 4px;
  background: white;
  object-fit: contain;
  width: 100%;
  height: 100%;
}

.hc-company {
  font-size: 14px;
  font-weight: 600;
}

.hc-posted,
.hc-muted {
  color: var(--muted);
  font-size: 13px;
}

.hc-card-main h3 {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -.3px;
  color: var(--ink);
  margin: 15px 0 7px;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.hc-card:hover h3 {
  color: var(--blue);
}

.hc-location {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  color: #5e6e84;
  font-size: 14px;
  overflow-wrap: anywhere;
}

.hc-location svg {
  width: 16px;
  height: 20px;
  flex-shrink: 0;
}

.hc-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 14px;
}

.hc-badge {
  background: #f0f3f7;
  color: #475569;
  padding: 5px 10px;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 600;
  text-transform: capitalize;
}

.hc-remote {
  background: #e5f7ed;
  color: #087747;
}

.hc-salary {
  background: #edf3ff;
  color: #174aa5;
}

.hc-jobs .hc-bookmark {
  display: grid;
  place-items: center;
  position: absolute;
  top: 20px;
  right: 18px;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  color: #64748b;
  transition: all .2s;
}

.hc-jobs .hc-bookmark:hover {
  background: #edf3ff;
  color: var(--blue);
  transform: scale(1.12);
}

.hc-jobs .hc-saved {
  color: var(--blue);
  background: #edf3ff;
}

.hc-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 22px;
  padding: 13px 0;
  border-top: 1px solid #edf0f5;
  font-size: 13px;
}

.hc-card-footer a {
  color: var(--muted);
  text-decoration: none;
}

.hc-card-footer a:hover {
  text-decoration: underline;
}

.hc-card-footer button {
  color: var(--blue);
  font-weight: 600;
  padding: 4px 0;
}

.hc-details {
  position: sticky;
  top: 85px;
  background: white;
  border: 1px solid var(--line);
  border-radius: 18px;
  max-height: calc(100vh - 110px);
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #dbe3ef transparent;
  min-width: 0;
  outline: none;
}

.hc-details-content {
  padding: 30px;
  animation: hcSlide .3s ease both;
  overflow-wrap: anywhere;
}

.hc-details-content .hc-logo {
  width: 52px;
  height: 52px;
}

.hc-details-content h2 {
  margin-top: 22px;
  font-size: 26px;
  font-weight: 750;
  letter-spacing: -.6px;
  line-height: 1.3;
}

.hc-details-content h3 {
  font-size: 18px;
  margin-bottom: 15px;
}

.hc-actions {
  display: flex;
  gap: 12px;
  align-items: stretch;
  margin-top: 24px;
  flex-wrap: wrap;
}

.hc-apply,
.hc-save-large {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.hc-jobs .hc-save-large {
  border: 1px solid #d7e0ec;
  padding: 12px 19px;
  border-radius: 11px;
  font-weight: 600;
  transition: all .2s;
}

.hc-jobs .hc-save-large:hover {
  background: #eef4ff;
  border-color: #9cbcf2;
}

.hc-source {
  margin-top: 16px;
  font-size: 13px;
  color: var(--muted);
}

.hc-source a {
  text-decoration: none;
}

.hc-source a:hover {
  text-decoration: underline;
}

.hc-details hr {
  margin: 25px 0;
  border: none;
  border-top: 1px solid var(--line);
}

.hc-info-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.hc-info-grid small {
  display: block;
  color: var(--muted);
  font-size: 13px;
  margin-bottom: 4px;
}

.hc-info-grid strong {
  font-size: 14px;
  font-weight: 600;
}

.hc-description {
  white-space: pre-line;
  color: #43536a;
  line-height: 1.85;
  font-size: 15px;
}

.hc-notice {
  padding: 13px 16px;
  background: #eff5ff;
  color: #31578e;
  border-radius: 10px;
  font-size: 13px;
  margin-top: 20px;
}

.hc-bottom-apply {
  margin-top: 25px;
}

.hc-back {
  display: none;
}

.hc-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 18px 0;
  font-size: 14px;
}

.hc-pagination button {
  padding: 10px 14px;
  background: white;
  border: 1px solid var(--line);
  border-radius: 9px;
  color: var(--blue);
  font-weight: 600;
}

.hc-pagination button:hover:not(:disabled) {
  border-color: var(--blue);
}

.hc-empty {
  text-align: center;
  border: 1px solid var(--line);
  background: white;
  border-radius: 18px;
  padding: 70px 20px;
}

.hc-empty h2 {
  margin-bottom: 10px;
  font-size: 23px;
}

.hc-empty p {
  color: var(--muted);
  margin-bottom: 22px;
}

.hc-empty-icon {
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  border-radius: 50%;
  background: #eaf1ff;
  color: var(--blue);
  margin: 0 auto 18px;
}

.hc-loading {
  display: grid;
  gap: 15px;
}

.hc-skeleton {
  height: 185px;
  border-radius: 16px;
  background: linear-gradient(
    90deg,
    #eaf0f7 25%,
    #f7f9fc 50%,
    #eaf0f7 75%
  );
  background-size: 200% 100%;
  animation: hcShimmer 1.5s infinite;
}

.hc-attribution {
  text-align: center;
  padding: 35px 0 45px;
  color: var(--muted);
  font-size: 13px;
}

@keyframes hcEnter {
  from {
    opacity: 0;
    transform: translateY(12px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes hcSlide {
  from {
    opacity: 0;
    transform: translateX(10px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes hcShimmer {
  from {
    background-position: 200% 0;
  }

  to {
    background-position: -200% 0;
  }
}

@media (max-width: 800px) {
  .hc-container {
    width: calc(100% - 28px);
  }

  .hc-hero {
    padding: 32px 0 25px;
  }

  .hc-heading h1 {
    font-size: 32px;
    letter-spacing: -1px;
  }

  .hc-heading p {
    font-size: 14px;
  }

  .hc-search {
    grid-template-columns: 1fr;
    gap: 5px;
    padding: 10px;
    margin-top: 22px;
  }

  .hc-search-field {
    padding: 0 10px;
  }

  .hc-search-field:first-child {
    border-right: none;
    border-bottom: 1px solid var(--line);
  }

  .hc-search-field input {
    font-size: 16px;
  }

  .hc-search .hc-primary {
    width: 100%;
  }

  .hc-popular {
    font-size: 12px;
    gap: 5px;
  }

  .hc-popular > span {
    display: none;
  }

  .hc-tabs {
    gap: 22px;
  }

  .hc-tabs button {
    font-size: 14px;
  }

  .hc-filters {
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: none;
    margin-top: 15px;
    padding-bottom: 6px;
  }

  .hc-filters > * {
    flex-shrink: 0;
    white-space: nowrap;
  }

  .hc-filters select,
  .hc-filters .hc-filter-button {
    font-size: 13px;
    padding: 9px 13px;
  }

  .hc-layout {
    display: block;
  }

  .hc-card.hc-selected {
    border-color: var(--line);
    box-shadow: none;
  }

  .hc-card-main {
    padding: 18px;
  }

  .hc-card-main h3 {
    font-size: 17px;
  }

  .hc-details {
    display: none;
    position: static;
    max-height: none;
  }

  .hc-show-details .hc-details {
    display: block;
  }

  .hc-show-details .hc-list {
    display: none;
  }

  .hc-details-content {
    padding: 20px;
  }

  .hc-details-content h2 {
    font-size: 23px;
  }

  .hc-jobs .hc-back {
    display: block;
    color: var(--blue);
    font-weight: 600;
    padding: 18px 20px;
    width: 100%;
    text-align: left;
    border-bottom: 1px solid var(--line);
  }

  .hc-result-summary {
    margin: 20px 0 14px;
  }

  .hc-result-summary h2 {
    font-size: 20px;
  }

  .hc-result-summary > span {
    font-size: 12px;
  }

  .hc-actions .hc-apply {
    flex: 1;
    padding: 13px 16px;
  }

  .hc-jobs .hc-save-large {
    padding: 12px;
  }

  .hc-card-footer {
    margin: 0 18px;
  }
}

@media (max-width: 380px) {
  .hc-info-grid {
    grid-template-columns: 1fr;
  }

  .hc-actions {
    flex-direction: column;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hc-jobs *,
  .hc-jobs *::before,
  .hc-jobs *::after {
    animation: none !important;
    transition: none !important;
  }
}
`;