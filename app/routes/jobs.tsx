
import { useEffect, useMemo, useState } from "react";
import type { Route } from "./+types/jobs";
import Navbar from "../components/Navbar";

/* meta data added */
export function meta({}: Route.MetaArgs) {
  return [
    {
      title: "Global Job Search | Remote, India, Gulf & International Jobs | HammerCV",
    },
    {
      name: "description",
      content:
        "Explore remote, India, Gulf, European and international career opportunities with HammerCV. Search by job title, location, work mode and experience level.",
    },
    {
      name: "robots",
      content: "noindex, follow",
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
      content: "Global Job Search | HammerCV",
    },
    {
      property: "og:description",
      content:
        "Explore remote and international career opportunities across India, the Gulf, Europe and beyond.",
    },
    {
      property: "og:url",
      content: "https://hammercv.vercel.app/jobs",
    },
    {
      name: "twitter:card",
      content: "summary",
    },
    {
      name: "twitter:title",
      content: "Global Job Search | HammerCV",
    },
    {
      name: "twitter:description",
      content:
        "Explore remote, Gulf, European and international career opportunities with HammerCV.",
    },
  ];
}


type Category =
  | "All Jobs"
  | "Remote Worldwide"
  | "Remote India"
  | "Gulf"
  | "Europe"
  | "International";

type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  country: string;
  region: string;
  workMode: "Remote" | "Hybrid" | "On-site";
  employmentType: string;
  experience: string;
  salary?: string;
  description: string;
  skills: string[];
  applyUrl: string;
};

// Real job listings will be added when a live job API is connected.
const jobs: Job[] = [];

const categories: { name: Category; description: string; icon: string }[] = [
  { name: "All Jobs", description: "Explore opportunities worldwide", icon: "🌍" },
  { name: "Remote Worldwide", description: "Work remotely across the globe", icon: "💻" },
  { name: "Remote India", description: "Remote opportunities in India", icon: "🇮🇳" },
  { name: "Gulf", description: "Explore jobs across the Gulf", icon: "🏙️" },
  { name: "Europe", description: "Discover European opportunities", icon: "🇪🇺" },
  { name: "International", description: "Explore international careers", icon: "✈️" },
];

const gulfCountries = ["UAE", "Saudi Arabia", "Qatar", "Kuwait", "Bahrain", "Oman"];

const europeanCountries = [
  "Germany", "United Kingdom", "France", "Netherlands", "Ireland", "Sweden",
  "Switzerland", "Norway", "Denmark", "Belgium", "Spain", "Italy", "Portugal",
  "Poland", "Austria", "Finland", "Luxembourg", "Czech Republic",
];

const internationalCountries = [
  "United States", "Canada", "Australia", "Singapore",
  "Japan", "New Zealand", "South Korea", "South Africa",
];

const gulfSet = new Set(gulfCountries);
const europeSet = new Set(europeanCountries);

function getCategoryMatch(job: Job, category: Category): boolean {
  switch (category) {
    case "Remote Worldwide":
      return job.workMode === "Remote";
    case "Remote India":
      return job.workMode === "Remote" && job.country.toLowerCase() === "india";
    case "Gulf":
      return gulfSet.has(job.country);
    case "Europe":
      return europeSet.has(job.country);
    case "International":
      return (
        !gulfSet.has(job.country) &&
        !europeSet.has(job.country) &&
        job.country.toLowerCase() !== "india"
      );
    default:
      return true;
  }
}

export default function Jobs() {
  const [category, setCategory] = useState<Category>("All Jobs");
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [country, setCountry] = useState("");
  const [workMode, setWorkMode] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [experience, setExperience] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  // Temporary announcement shown whenever the Jobs page opens.
  const [showAnnouncement, setShowAnnouncement] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowAnnouncement(false);
    }, 4600);

    return () => window.clearTimeout(timer);
  }, []);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const searchText = keyword.trim().toLowerCase();
      const locationText = location.trim().toLowerCase();

      const matchesKeyword =
        !searchText ||
        job.title.toLowerCase().includes(searchText) ||
        job.company.toLowerCase().includes(searchText) ||
        job.skills.some((skill) => skill.toLowerCase().includes(searchText));

      const matchesLocation =
        !locationText ||
        job.location.toLowerCase().includes(locationText) ||
        job.country.toLowerCase().includes(locationText) ||
        job.region.toLowerCase().includes(locationText) ||
        (locationText.includes("remote") && job.workMode === "Remote");

      const matchesCountry = !country || job.country === country;
      const matchesWorkMode = !workMode || job.workMode === workMode;
      const matchesEmployment = !employmentType || job.employmentType === employmentType;
      const matchesExperience = !experience || job.experience === experience;
      const matchesCategory = getCategoryMatch(job, category);

      return (
        matchesKeyword &&
        matchesLocation &&
        matchesCountry &&
        matchesWorkMode &&
        matchesEmployment &&
        matchesExperience &&
        matchesCategory
      );
    });
  }, [
    keyword,
    location,
    country,
    workMode,
    employmentType,
    experience,
    category,
  ]);

  const selectCategory = (selected: Category) => {
    setCategory(selected);
    setCountry("");
    setWorkMode(
      selected === "Remote Worldwide" || selected === "Remote India"
        ? "Remote"
        : "",
    );

    if (selected === "Remote India") {
      setCountry("India");
      setLocation("India");
    } else if (selected === "Remote Worldwide") {
      setLocation("Remote");
    } else {
      setLocation("");
    }
  };

  const selectCountry = (selectedCountry: string) => {
    setCountry(selectedCountry);
    setLocation(selectedCountry);
    setWorkMode("");

    setCategory(
      gulfSet.has(selectedCountry)
        ? "Gulf"
        : europeSet.has(selectedCountry)
          ? "Europe"
          : "International",
    );
  };

  const clearSearch = () => {
    setKeyword("");
    setLocation("");
    setCountry("");
    setWorkMode("");
    setEmploymentType("");
    setExperience("");
    setCategory("All Jobs");
  };

  const hasActiveFilters =
    keyword.trim() !== "" ||
    location.trim() !== "" ||
    country !== "" ||
    workMode !== "" ||
    employmentType !== "" ||
    experience !== "" ||
    category !== "All Jobs";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0b0b12] dark:text-white">
      <Navbar />

      {/* ANIMATED COMING SOON ANNOUNCEMENT */}
      {showAnnouncement && (
        <>
          <style>
            {`
              @keyframes jobsAnnouncement {
                0% {
                  opacity: 0;
                  transform: translateY(35px) scale(0.90);
                }
                12% {
                  opacity: 1;
                  transform: translateY(0) scale(1);
                }
                78% {
                  opacity: 1;
                  transform: translateY(0) scale(1);
                }
                100% {
                  opacity: 0;
                  transform: translateY(-35px) scale(0.96);
                }
              }

              .jobs-announcement {
                animation: jobsAnnouncement 6.6s ease-in-out forwards;
              }

              @media (prefers-reduced-motion: reduce) {
                .jobs-announcement {
                  animation: none;
                }
              }
            `}
          </style>

          {/* CENTERED POPUP */}
          <div className="pointer-events-none fixed inset-0 z-100 flex items-center justify-center px-4">
            <div
              role="status"
              aria-live="polite"
              className="jobs-announcement pointer-events-auto relative w-full max-w-xl"
            >
              <div className="relative overflow-hidden rounded-3xl border border-violet-300/30 bg-[#15102b]/95 p-7 text-center text-white shadow-2xl shadow-violet-950/50 backdrop-blur-xl sm:p-10">
                {/* Background glow effects */}
                <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-fuchsia-500/25 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-16 -left-12 h-40 w-40 rounded-full bg-violet-500/25 blur-3xl" />

                <div className="relative flex flex-col items-center">
                  {/* Icon */}
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-violet-300/25 bg-linear-to-br from-violet-500/30 to-fuchsia-500/20 text-4xl shadow-lg shadow-violet-500/20">
                    🚀
                  </div>

                  {/* Labels */}
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-violet-300">
                      HammerCV Update
                    </span>

                    <span className="rounded-full border border-amber-300/20 bg-amber-400/10 px-3 py-1 text-[10px] font-bold tracking-wider text-amber-200">
                      COMING SOON
                    </span>
                  </div>

                  {/* Heading */}
                  <h3 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
                    We're building something exciting!
                  </h3>

                  {/* Description */}
                  <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-300 sm:text-base">
                    Find Jobs is currently under development. We're working
                    to bring you exciting career opportunities soon.
                  </p>

                  {/* Status indicator */}
                  <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-violet-300/15 bg-violet-400/10 px-4 py-2">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                    <span className="text-xs font-semibold text-violet-200">
                      Something great is on its way
                    </span>
                  </div>
                </div>

                {/* Animated progress bar */}
                <div className="relative mt-8 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-full origin-left rounded-full bg-linear-to-r from-violet-400 via-fuchsia-400 to-pink-400 animate-[announcementProgress_6.6s_linear_forwards]" />
                </div>
              </div>
            </div>
          </div>

          <style>
            {`
              @keyframes announcementProgress {
                from { transform: scaleX(1); }
                to { transform: scaleX(0); }
              }
            `}
          </style>
        </>
      )}

      <main className="w-full px-3 pb-16 pt-6 sm:px-5 lg:px-7 xl:px-9">

        {/* OPPORTUNITY EXPLORER */}
        <section className="mb-12">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600">
                Explore opportunities
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Opportunity Explorer
              </h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Choose where and how you want to work.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {categories.map((item) => {
              const active = category === item.name;

              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => selectCategory(item.name)}
                  className={`group relative overflow-hidden rounded-2xl border p-6 text-left transition-all duration-300 hover:-translate-y-2 hover:scale-[1.02] hover:shadow-xl hover:shadow-violet-500/10 active:scale-[0.98] ${
                    active
                      ? "border-violet-500 bg-violet-50 shadow-lg shadow-violet-500/10 dark:bg-violet-500/10"
                      : "border-slate-200 bg-white hover:border-violet-400 dark:border-white/10 dark:bg-white/3 dark:hover:border-violet-500/50"
                  }`}
                >
                  <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-500/5 transition-all duration-500 group-hover:scale-150 group-hover:bg-violet-500/10" />

                  <div className="relative flex items-center justify-between">
                    <span className="text-4xl transition-transform duration-300 group-hover:scale-125 group-hover:rotate-6">
                      {item.icon}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                        active
                          ? "bg-violet-600 text-white"
                          : "bg-slate-100 text-slate-500 group-hover:bg-violet-100 group-hover:text-violet-700 dark:bg-white/10 dark:text-slate-300"
                      }`}
                    >
                      {active ? "Selected" : "Explore →"}
                    </span>
                  </div>

                  <h3 className="relative mt-6 text-lg font-extrabold transition-colors group-hover:text-violet-600">
                    {item.name}
                  </h3>
                  <p className="relative mt-2 text-sm text-slate-500 dark:text-slate-400">
                    {item.description}
                  </p>
                  <div className="relative mt-5 h-1 w-10 rounded-full bg-violet-200 transition-all duration-300 group-hover:w-20 group-hover:bg-violet-600" />
                </button>
              );
            })}
          </div>
        </section>

        {/* HERO SECTION */}
        <section className="relative overflow-hidden rounded-3xl bg-[#100d25] text-white">
          <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-violet-600/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-40 left-1/3 h-96 w-96 rounded-full bg-fuchsia-600/20 blur-3xl" />

          <div className="relative px-5 pb-10 pt-12 sm:px-10 sm:pb-12 sm:pt-16 lg:px-14">
            <div className="mx-auto max-w-4xl text-center">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-violet-200">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                Explore opportunities worldwide
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Find Your Next
                <span className="mt-2 block bg-linear-to-r from-violet-300 via-fuchsia-300 to-pink-300 bg-clip-text text-transparent">
                  Career Opportunity
                </span>
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                Discover remote, Gulf, European and international
                opportunities. Find a role that matches your skills and
                career goals.
              </p>
            </div>

            {/* LARGE SEARCH BAR */}
            <div className="relative mx-auto mt-10 max-w-6xl rounded-3xl border border-white/40 bg-white p-4 shadow-2xl shadow-black/20 sm:p-6">
              <form
                onSubmit={(event) => event.preventDefault()}
                className="grid gap-4 lg:grid-cols-[1.2fr_1fr_auto]"
              >
                {/* JOB TITLE SEARCH */}
                <div className="flex min-h-26.25 min-w-0 items-center gap-4 rounded-2xl border-2 border-slate-100 bg-slate-50 px-5 py-4 transition-all duration-300 focus-within:border-violet-500 focus-within:bg-white focus-within:shadow-lg focus-within:shadow-violet-500/10">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-2xl text-violet-700">
                    ⌕
                  </div>
                  <div className="min-w-0 flex-1">
                    <label htmlFor="job-keyword" className="block text-sm font-extrabold text-slate-800">
                      What are you looking for?
                    </label>
                    <input
                      id="job-keyword"
                      type="text"
                      value={keyword}
                      onChange={(event) => setKeyword(event.target.value)}
                      placeholder="Job title, skills or company"
                      className="mt-2 w-full border-0 bg-transparent p-0 text-base text-slate-800 outline-none placeholder:text-slate-400 focus:ring-0"
                    />
                  </div>
                  {keyword && (
                    <button
                      type="button"
                      onClick={() => setKeyword("")}
                      aria-label="Clear job search"
                      className="rounded-full px-2 text-xl text-slate-400 transition hover:rotate-90 hover:text-violet-600"
                    >
                      ×
                    </button>
                  )}
                </div>

                {/* LOCATION SEARCH */}
                <div className="flex min-h-26.25 min-w-0 items-center gap-4 rounded-2xl border-2 border-slate-100 bg-slate-50 px-5 py-4 transition-all duration-300 focus-within:border-violet-500 focus-within:bg-white focus-within:shadow-lg focus-within:shadow-violet-500/10">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-fuchsia-100 text-2xl text-fuchsia-700">
                    ⌖
                  </div>
                  <div className="min-w-0 flex-1">
                    <label htmlFor="job-location" className="block text-sm font-extrabold text-slate-800">
                      Where do you want to work?
                    </label>
                    <input
                      id="job-location"
                      type="text"
                      value={location}
                      onChange={(event) => {
                        setLocation(event.target.value);
                        setCountry("");
                      }}
                      placeholder="City, country or Remote"
                      className="mt-2 w-full border-0 bg-transparent p-0 text-base text-slate-800 outline-none placeholder:text-slate-400 focus:ring-0"
                    />
                  </div>
                  {location && (
                    <button
                      type="button"
                      onClick={() => {
                        setLocation("");
                        setCountry("");
                      }}
                      aria-label="Clear location"
                      className="rounded-full px-2 text-xl text-slate-400 transition hover:rotate-90 hover:text-violet-600"
                    >
                      ×
                    </button>
                  )}
                </div>

                {/* SEARCH BUTTON */}
                <button
                  type="submit"
                  className="group flex min-h-26.25 items-center justify-center gap-3 rounded-2xl bg-linear-to-r from-violet-600 via-purple-600 to-fuchsia-600 px-8 py-5 text-base font-extrabold text-white shadow-xl shadow-violet-500/25 transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:shadow-2xl hover:shadow-violet-500/30 active:translate-y-0 active:scale-95"
                >
                  <span>Search Jobs</span>
                  <span className="text-xl transition-transform duration-300 group-hover:translate-x-2">→</span>
                </button>
              </form>

              {/* POPULAR SEARCHES */}
              <div className="mt-5 flex flex-wrap items-center gap-3 px-1">
                <span className="text-xs font-bold text-slate-400">Popular searches:</span>
                {["React Developer", "Frontend Developer", "UI/UX Designer", "Data Analyst"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setKeyword(item)}
                    className="rounded-full border border-violet-100 bg-violet-50 px-4 py-2 text-xs font-bold text-violet-700 transition-all duration-300 hover:-translate-y-1 hover:border-violet-400 hover:bg-violet-600 hover:text-white hover:shadow-lg hover:shadow-violet-500/20 active:scale-95"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-5 text-xs font-medium text-slate-300 sm:gap-8">
              <span>🌍 Global opportunities</span>
              <span>💻 Remote-friendly roles</span>
              <span>🚀 Career growth</span>
            </div>
          </div>
        </section>

        {/* POPULAR DESTINATIONS */}
        <section className="mt-12">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600">
              Explore by destination
            </p>
            <h2 className="mt-2 text-2xl font-extrabold">Popular Job Destinations</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Select a country to explore opportunities there.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {/* GULF COUNTRIES */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/3">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🌆</span>
                <div>
                  <h3 className="font-bold">Gulf Countries</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Middle East opportunities</p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {gulfCountries.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => selectCountry(item)}
                    className={`rounded-full border px-3 py-2 text-xs font-semibold transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${
                      country === item
                        ? "border-violet-600 bg-violet-600 text-white"
                        : "border-slate-200 text-slate-600 hover:border-violet-400 hover:bg-violet-50 hover:text-violet-600 dark:border-white/10 dark:text-slate-300"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* EUROPE */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/3">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🇪🇺</span>
                <div>
                  <h3 className="font-bold">Europe</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Discover European jobs</p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {europeanCountries.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => selectCountry(item)}
                    className={`rounded-full border px-3 py-2 text-xs font-semibold transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${
                      country === item
                        ? "border-violet-600 bg-violet-600 text-white"
                        : "border-slate-200 text-slate-600 hover:border-violet-400 hover:bg-violet-50 hover:text-violet-600 dark:border-white/10 dark:text-slate-300"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* OTHER COUNTRIES */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/3">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🌎</span>
                <div>
                  <h3 className="font-bold">Other Countries</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">International opportunities</p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {internationalCountries.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => selectCountry(item)}
                    className={`rounded-full border px-3 py-2 text-xs font-semibold transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${
                      country === item
                        ? "border-violet-600 bg-violet-600 text-white"
                        : "border-slate-200 text-slate-600 hover:border-violet-400 hover:bg-violet-50 hover:text-violet-600 dark:border-white/10 dark:text-slate-300"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* JOB RESULTS */}
        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600">Find your next role</p>
              <h2 className="mt-2 text-2xl font-extrabold">
                {category === "All Jobs" ? "Latest Opportunities" : category}
              </h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                {filteredJobs.length} opportunities found
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-1 hover:border-violet-400 hover:text-violet-600 dark:border-white/10 dark:bg-white/3"
            >
              ⚙ {showFilters ? "Hide Filters" : "Filters"}
            </button>
          </div>

          {/* FILTERS */}
          {showFilters && (
            <div className="mt-5 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4 dark:border-white/10 dark:bg-white/3">
              <div>
                <label htmlFor="country-filter" className="mb-2 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Country
                </label>
                <select
                  id="country-filter"
                  value={country}
                  onChange={(event) => {
                    if (event.target.value) selectCountry(event.target.value);
                    else setCountry("");
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:bg-[#151321]"
                >
                  <option value="">All countries</option>
                  <option value="India">India</option>
                  {gulfCountries.map((item) => <option key={item} value={item}>{item}</option>)}
                  {europeanCountries.map((item) => <option key={item} value={item}>{item}</option>)}
                  {internationalCountries.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>

              <div>
                <label htmlFor="work-mode-filter" className="mb-2 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Work mode
                </label>
                <select
                  id="work-mode-filter"
                  value={workMode}
                  onChange={(event) => setWorkMode(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:bg-[#151321]"
                >
                  <option value="">All work modes</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                </select>
              </div>

              <div>
                <label htmlFor="employment-filter" className="mb-2 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Employment type
                </label>
                <select
                  id="employment-filter"
                  value={employmentType}
                  onChange={(event) => setEmploymentType(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:bg-[#151321]"
                >
                  <option value="">All employment types</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                  <option value="Freelance">Freelance</option>
                </select>
              </div>

              <div>
                <label htmlFor="experience-filter" className="mb-2 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Experience level
                </label>
                <select
                  id="experience-filter"
                  value={experience}
                  onChange={(event) => setExperience(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:bg-[#151321]"
                >
                  <option value="">All experience levels</option>
                  <option value="Entry level">Entry level</option>
                  <option value="Mid level">Mid level</option>
                  <option value="Senior level">Senior level</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>

              <div className="sm:col-span-2 lg:col-span-4">
                <button
                  type="button"
                  onClick={clearSearch}
                  className="text-sm font-semibold text-violet-600 transition hover:text-fuchsia-600"
                >
                  Clear all filters
                </button>
              </div>
            </div>
          )}

          {/* JOB CARDS OR EMPTY STATE */}
          <div className="mt-6 space-y-4">
            {filteredJobs.length > 0 ? (
              filteredJobs.map((job) => (
                <article
                  key={job.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-lg hover:shadow-violet-500/5 sm:p-6 dark:border-white/10 dark:bg-white/3"
                >
                  <div className="flex flex-col justify-between gap-5 sm:flex-row">
                    <div className="min-w-0">
                      <h3 className="text-lg font-bold">{job.title}</h3>
                      <p className="mt-1 text-sm font-medium text-violet-600">{job.company}</p>
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>📍 {job.location}</span>
                        <span>🌐 {job.workMode}</span>
                        <span>💼 {job.employmentType}</span>
                        <span>🎯 {job.experience}</span>
                      </div>
                      <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">{job.description}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {job.skills.map((skill) => (
                          <span key={skill} className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-medium text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-start justify-between gap-4 sm:items-end">
                      {job.salary && (
                        <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{job.salary}</span>
                      )}
                      <a
                        href={job.applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-violet-700 hover:shadow-lg hover:shadow-violet-500/20"
                      >
                        Apply Now →
                      </a>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center dark:border-white/15 dark:bg-white/3">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-3xl dark:bg-violet-500/10">
                  🔎
                </div>
                <h3 className="mt-5 text-lg font-bold">
                  {hasActiveFilters ? "No matching jobs found" : "Your next opportunity starts here"}
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                  {hasActiveFilters
                    ? "Try changing your search or removing some filters to explore more opportunities."
                    : "Job listings will appear here once a live job source is connected. You can already explore destinations and prepare your search."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="mt-5 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-violet-700"
                  >
                    Clear Search
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* BOTTOM SECTION */}
        <section className="mt-12 overflow-hidden rounded-3xl bg-linear-to-r from-violet-700 to-fuchsia-700 p-6 text-white sm:p-9">
          <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-200">
                Your career journey
              </p>
              <h2 className="mt-2 text-2xl font-extrabold">
                Find opportunities beyond borders.
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-violet-100">
                Explore global career possibilities and discover roles
                that match your skills, experience and ambitions.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                clearSearch();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="shrink-0 rounded-xl bg-white px-5 py-3 text-sm font-bold text-violet-700 transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:bg-violet-50 active:scale-95"
            >
              Explore Jobs →
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
