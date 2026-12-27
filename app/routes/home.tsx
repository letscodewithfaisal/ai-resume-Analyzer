
import { motion } from "framer-motion";
import type { Route } from "./+types/home";
import { useState, useEffect, type ChangeEvent } from "react";
import Navbar from "~/components/Navbar";
import { Link, useNavigate } from "react-router";


export function meta({}: Route.MetaArgs) {
  return [
    {
      title: "Free AI Resume Builder & ATS Resume Checker | HammerCV",
    },
    {
      name: "description",
      content:
        "Build a professional resume, check ATS compatibility, improve your CV with AI, explore job opportunities and create tailored cover letters with HammerCV.",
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
      content: "Free AI Resume Builder & ATS Resume Checker | HammerCV",
    },
    {
      property: "og:description",
      content:
        "Create professional resumes, improve your CV with AI and prepare stronger job applications using HammerCV.",
    },
    {
      property: "og:url",
      content: "https://hammercv.vercel.app/",
    },
    {
      name: "twitter:card",
      content: "summary",
    },
    {
      name: "twitter:title",
      content: "Free AI Resume Builder | HammerCV",
    },
    {
      name: "twitter:description",
      content:
        "Build resumes, check ATS compatibility and improve your career documents with HammerCV.",
    },
  ];
}

const careerTools = [
  {
    number: "01",
    icon: "✦",
    title: "Improve Resume",
    description:
      "Transform your existing resume with AI-powered suggestions and stronger professional wording.",
    tag: "AI POWERED",
    href: "/improve-resume",
    color: "violet",
  },
  {
    number: "02",
    icon: "⌕",
    title: "Find Jobs",
    description:
      "Explore job opportunities and discover roles that match your career goals.",
    tag: "FREE JOB SEARCH",
    href: "/jobs",
    color: "cyan",
  },
  {
    number: "03",
    icon: "▤",
    title: "Build Resume",
    description:
      "Create a professional resume with structured sections and modern templates.",
    tag: "RESUME BUILDER",
    href: "/make-resume",
    color: "emerald",
  },
  {
    number: "04",
    icon: "✉",
    title: "Cover Letter",
    description:
      "Create tailored cover letters that help you introduce yourself with confidence.",
    tag: "AI WRITING",
    href: "/cover-letter",
    color: "pink",
  },
];

const jobRoles = [
  { slug: "frontend-developer", name: "Frontend Developer", template: "modern", color: "violet", initials: "FE" },
  { slug: "backend-developer", name: "Backend Developer", template: "classic", color: "blue", initials: "BE" },
  { slug: "full-stack-developer", name: "Full Stack Developer", template: "compact", color: "indigo", initials: "FS" },
  { slug: "java-developer", name: "Java Developer", template: "classic", color: "orange", initials: "JV" },
  { slug: "python-developer", name: "Python Developer", template: "modern", color: "cyan", initials: "PY" },
  { slug: "data-analyst", name: "Data Analyst", template: "compact", color: "emerald", initials: "DA" },
  { slug: "data-scientist", name: "Data Scientist", template: "classic", color: "blue", initials: "DS" },
  { slug: "ui-ux-designer", name: "UI/UX Designer", template: "modern", color: "pink", initials: "UX" },
  { slug: "devops-engineer", name: "DevOps Engineer", template: "compact", color: "orange", initials: "DO" },
  { slug: "cloud-engineer", name: "Cloud Engineer", template: "classic", color: "cyan", initials: "CL" },
  { slug: "business-analyst", name: "Business Analyst", template: "classic", color: "indigo", initials: "BA" },
  { slug: "digital-marketer", name: "Digital Marketer", template: "modern", color: "pink", initials: "DM" },
];

const launchpadFeatures = [
  {
    icon: "◎",
    title: "Interview Prep Studio",
    description:
      "Prepare for interviews with role-specific questions, practice prompts and answer guidance.",
    tag: "CAREER DEVELOPMENT",
  },
  {
    icon: "⌁",
    title: "Skill Gap Planner",
    description:
      "Identify skills to develop for your target role and build a practical learning checklist.",
    tag: "SKILL DEVELOPMENT",
  },
  {
    icon: "▥",
    title: "Application Pipeline",
    description:
      "Keep your job applications organised from your first application to the final decision.",
    tag: "JOB ORGANISATION",
  },
  {
    icon: "↗",
    title: "Career Roadmap",
    description:
      "Break your career goals into clear milestones and track your professional growth.",
    tag: "CAREER PLANNING",
  },
];

// ==========================================
// HammerCV membership configuration
// ==========================================

const trialLive = true;
const jobApplyLive = false;

const freeCredits = trialLive
  ? "10 one-time AI credits for new users"
  : "2 shared AI credits";

const plans = [
  {
    name: "Free",

    subtitle: "A great place to start",

    price: "₹0",

    period: "Forever free",

    credits: freeCredits,

    description: trialLive
      ? "Try Premium and Pro tools. Upgrade when your trial credits run out."
      : "Build your resume and check how it performs in an ATS.",

    features: [
      "ATS resume analysis",
      "Basic resume feedback",
      "Resume builder templates",
      "PDF resume download",
      "Browse job opportunities",

      ...(trialLive
        ? [
            "AI resume improvement",
            "AI cover letters · 1 credit each",

            ...(jobApplyLive
              ? [
                  "Unlock a job application · 1 credit per job",
                ]
              : []),
          ]
        : []),
    ],

    limitations: trialLive
      ? []
      : [
          "Advanced AI rewriting",
          "Saved career history",
          "Advanced career tools",
        ],

    href: "/upload",

    button: "Start for Free",

    style: "free",
  },

  {
    name: "Premium",

    subtitle: "For your next career move",

    price: "₹49",

    period: "One-time · 30 days",

    credits: "23 Premium credits",

    description:
      "Improve your resume and write a cover letter tailored to each job.",

    features: [
      "All basic Free tools",
      "20 regular + 3 bonus credits",
      "AI resume improvement",
      "Improve selected resume sections",
      "Advanced resume feedback",
      "AI cover letters · 1 credit each",
      "Choose a professional, confident or enthusiastic tone",
      "Premium career dashboard",
      "30 days of Premium access",
      "No automatic renewal",
    ],

    limitations: [],

    href: "/premium",

    button: "Get Premium",

    style: "premium",
  },

  {
    name: "Pro",

    subtitle: "The complete career workspace",

    price: "₹99",

    period: "One-time · 30 days",

    credits: "50 additional AI credits",

    description:
      "Tailor your resume to each role and track your applications.",

    features: [
      "Everything in Premium",
      "50 additional AI credits",
      "AI resume creation and improvement",
      "Advanced resume rewriting",
      "Job-specific resume tailoring",
      "AI cover letters · 1 credit each",

      ...(jobApplyLive
        ? ["Apply to jobs with Pro"]
        : []),

      "Application tracking",
      "Career workspace",
      "Save career documents",
      "No automatic renewal",
    ],

    limitations: [],

    href: "/premium",

    button: "Explore Pro",

    style: "pro",
  },
];

const atsTips = [
  {
    number: "01",
    icon: "⌕",
    title: "Use relevant keywords",
    description:
      "Include skills, tools and qualifications that match the job description. Use them naturally in your experience and skills sections.",
  },
  {
    number: "02",
    icon: "▤",
    title: "Keep formatting simple",
    description:
      "Use clear headings, readable fonts and a consistent layout. Avoid complicated tables and graphics that may confuse some ATS systems.",
  },
  {
    number: "03",
    icon: "↗",
    title: "Show measurable results",
    description:
      "Describe what you achieved using numbers where possible, such as revenue increased, time saved or projects completed.",
  },
  {
    number: "04",
    icon: "✓",
    title: "Tailor every application",
    description:
      "Adapt your summary, skills and experience to the role. A relevant resume is more useful than sending the same version everywhere.",
  },
];

const careerGuides = [
  {
    category: "RESUME WRITING",
    title: "How to write a professional resume with no experience",
    description:
      "Learn how to present education, projects, internships and transferable skills when starting your career.",
    icon: "▤",
    href: "/make-resume",
    color: "violet",
  },
  {
    category: "JOB SEARCH",
    title: "How to prepare your CV for Gulf country jobs",
    description:
      "Understand how to prepare your application when exploring opportunities across the UAE and other Gulf markets.",
    icon: "⌕",
    href: "/jobs",
    color: "cyan",
  },
  {
    category: "INTERVIEW PREPARATION",
    title: "How to prepare for your next job interview",
    description:
      "Organise examples of your work, practise common questions and communicate your strengths clearly.",
    icon: "◎",
    href: "/improve-resume",
    color: "pink",
  },
];

const globalMarkets = [
  {
    country: "United Arab Emirates",
    short: "UAE",
    city: "Dubai · Abu Dhabi · Sharjah",
    flag: "🇦🇪",
    description: "Explore opportunities across technology, finance, hospitality and more.",
  },
  {
    country: "Saudi Arabia",
    short: "KSA",
    city: "Riyadh · Jeddah · NEOM",
    flag: "🇸🇦",
    description: "Discover roles across growing business, technology and infrastructure sectors.",
  },
  {
    country: "Qatar",
    short: "QAT",
    city: "Doha · Lusail",
    flag: "🇶🇦",
    description: "Explore opportunities in engineering, services, technology and business.",
  },
  {
    country: "Other Gulf Markets",
    short: "GCC",
    city: "Oman · Bahrain · Kuwait",
    flag: "🌍",
    description: "Broaden your search to more employers and locations across the Gulf.",
  },
];

function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  description: string;
  align?: "left" | "center";
}) {
  return (
    <div
      className={`mb-9 ${
        align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"
      }`}
    >
      <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-[10px] font-extrabold tracking-[0.18em] text-violet-700 dark:border-violet-400/20 dark:bg-violet-400/10 dark:text-violet-300">
        <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
        {eyebrow}
      </div>
      <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] dark:text-white">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-7 text-slate-500 sm:text-base dark:text-slate-400">
        {description}
      </p>
    </div>
  );
}

function ResumePreview({
  role,
  index,
}: {
  role: (typeof jobRoles)[number];
  index: number;
}) {
  const themes = [
    {
      sidebar: "bg-violet-950",
      accent: "text-violet-700",
      line: "bg-violet-200",
      heading: "bg-violet-700",
    },
    {
      sidebar: "bg-slate-800",
      accent: "text-blue-700",
      line: "bg-blue-200",
      heading: "bg-blue-700",
    },
    {
      sidebar: "bg-indigo-950",
      accent: "text-indigo-700",
      line: "bg-indigo-200",
      heading: "bg-indigo-700",
    },
    {
      sidebar: "bg-emerald-950",
      accent: "text-emerald-700",
      line: "bg-emerald-200",
      heading: "bg-emerald-700",
    },
  ];

  const theme = themes[index % themes.length];

  return (
    <div className="relative rounded-xl bg-slate-100 p-3 sm:p-4">
      <div className="mx-auto min-h-77.5 max-w-77.5 overflow-hidden rounded-md bg-white shadow-xl transition duration-300 group-hover:-translate-y-1 group-hover:shadow-2xl sm:min-h-87.5">
        <div className="flex min-h-77.5 sm:min-h-87.5">
          <div className={`w-[31%] shrink-0 p-3 text-white ${theme.sidebar}`}>
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/50 bg-white/15 text-sm font-black">
              {role.initials}
            </div>
            <p className="mb-2 text-[8px] font-black tracking-widest text-white/90">CONTACT</p>
            <div className="mb-2 h-1 rounded-full bg-white/60" />
            <div className="mb-2 h-1 w-4/5 rounded-full bg-white/35" />
            <div className="mb-2 h-1 w-3/4 rounded-full bg-white/35" />
            <p className="mb-2 mt-6 text-[8px] font-black tracking-widest text-white/90">SKILLS</p>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="mb-2">
                <div className="mb-1 h-1 w-4/5 rounded-full bg-white/65" />
                <div className="h-1 rounded-full bg-white/20">
                  <div className="h-1 rounded-full bg-white/80" style={{ width: `${90 - i * 10}%` }} />
                </div>
              </div>
            ))}
            <p className="mb-2 mt-6 text-[8px] font-black tracking-widest text-white/90">EDUCATION</p>
            <div className="mb-2 h-1 rounded-full bg-white/60" />
            <div className="h-1 w-3/4 rounded-full bg-white/35" />
          </div>

          <div className="min-w-0 flex-1 p-4">
            <h3 className="text-[13px] font-black leading-tight text-slate-900">Alex Morgan</h3>
            <p className={`mt-1 text-[8px] font-bold ${theme.accent}`}>
              {role.name.toUpperCase()}
            </p>
            <div className={`mt-3 h-1 w-12 rounded-full ${theme.heading}`} />
            <p className={`mb-2 mt-4 text-[8px] font-black tracking-widest ${theme.accent}`}>
              PROFESSIONAL SUMMARY
            </p>
            <div className="mb-1 h-1 rounded-full bg-slate-200" />
            <div className="mb-1 h-1 rounded-full bg-slate-200" />
            <div className="h-1 w-4/5 rounded-full bg-slate-200" />
            <p className={`mb-2 mt-5 text-[8px] font-black tracking-widest ${theme.accent}`}>
              EXPERIENCE
            </p>
            <p className="mb-2 text-[8px] font-bold text-slate-700">Professional Experience</p>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="mb-2">
                <div className="mb-1 h-1 rounded-full bg-slate-200" />
                <div className="mb-1 h-1 w-5/6 rounded-full bg-slate-200" />
                <div className={`h-1 w-3/4 rounded-full ${theme.line}`} />
              </div>
            ))}
            <p className={`mb-2 mt-4 text-[8px] font-black tracking-widest ${theme.accent}`}>
              PROJECTS
            </p>
            <div className="mb-1 h-1 rounded-full bg-slate-200" />
            <div className="h-1 w-4/5 rounded-full bg-slate-200" />
          </div>
        </div>
      </div>
      <div className="absolute right-5 top-5 rounded-md bg-white px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-slate-600 shadow-md">
        {role.template}
      </div>
    </div>
  );
}

/* ANIMATED OPEN RESUME FOR HAMMERCV WORKSPACE */

const resumeSections = [
  { name: "PROFILE", color: "bg-violet-500", width: "w-full" },
  { name: "EXPERIENCE", color: "bg-blue-500", width: "w-11/12" },
  { name: "EDUCATION", color: "bg-indigo-500", width: "w-4/5" },
  { name: "SKILLS", color: "bg-cyan-500", width: "w-full" },
];

function AnimatedResumePage({
  side,
}: {
  side: "left" | "right";
}) {
  const isLeft = side === "left";

  const sections = isLeft
    ? [
        { name: "PROFILE", delay: 0.8 },
        { name: "EXPERIENCE", delay: 1.2 },
      ]
    : [
        { name: "EDUCATION", delay: 1.4 },
        { name: "SKILLS", delay: 1.8 },
      ];

  return (
    <motion.div
      initial={{
        opacity: 0,
        rotateY: isLeft ? -38 : 38,
        x: isLeft ? 22 : -22,
      }}
      animate={{ opacity: 1, rotateY: 0, x: 0 }}
      transition={{
        duration: 1.25,
        delay: isLeft ? 0.15 : 0.35,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{
        transformOrigin: isLeft ? "right center" : "left center",
        transformStyle: "preserve-3d",
        backfaceVisibility: "hidden",
      }}
      className={`relative min-w-0 flex-1 overflow-hidden bg-white px-3 py-5 sm:px-5 sm:py-6 ${
        isLeft ? "rounded-l-md" : "rounded-r-md"
      }`}
    >
      {isLeft ? (
        <>
          {/* Resume identity */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75, duration: 0.6 }}
            className="flex items-center gap-2"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-violet-500 to-indigo-700 text-[9px] font-black text-white shadow-md sm:h-10 sm:w-10 sm:text-xs">
              AM
            </div>
            <div className="min-w-0 flex-1">
              <div className="h-2 w-4/5 rounded-full bg-slate-800" />
              <div className="mt-2 h-1 w-3/5 rounded-full bg-violet-400" />
            </div>
          </motion.div>
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.6 }}
          className="border-b border-slate-100 pb-3"
        >
          <div className="h-1.5 w-3/4 rounded-full bg-slate-700" />
          <div className="mt-2 h-1 w-1/2 rounded-full bg-slate-300" />
        </motion.div>
      )}

      {sections.map((section, index) => (
        <motion.div
          key={section.name}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: section.delay, duration: 0.65 }}
          className="mt-6 sm:mt-7"
        >
          <div className="flex items-center justify-between">
            <p className="text-[7px] font-black tracking-[0.16em] text-violet-700 sm:text-[9px]">
              {section.name}
            </p>
            <motion.span
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.9, 1.15, 0.9] }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                delay: index * 0.5,
              }}
              className="text-[9px] text-violet-400"
            >
              ✦
            </motion.span>
          </div>

          {index === 0 && isLeft && (
            <>
              <div className="mt-3 h-1 rounded-full bg-slate-200" />
              <div className="mt-1.5 h-1 rounded-full bg-slate-200" />
              <div className="mt-1.5 h-1 w-4/5 rounded-full bg-slate-200" />
            </>
          )}

          {index === 1 && isLeft && (
            <>
              {[0, 1].map((item) => (
                <div key={item} className="mt-3 border-l-2 border-violet-200 pl-2">
                  <div className="h-1.5 w-4/5 rounded-full bg-slate-700" />
                  <div className="mt-2 h-1 w-1/2 rounded-full bg-violet-300" />
                  <div className="mt-2 h-1 rounded-full bg-slate-200" />
                  <div className="mt-1.5 h-1 w-4/5 rounded-full bg-slate-200" />
                </div>
              ))}
            </>
          )}

          {index === 0 && !isLeft && (
            <>
              <div className="mt-3 h-1.5 w-4/5 rounded-full bg-slate-700" />
              <div className="mt-2 h-1 w-2/3 rounded-full bg-indigo-300" />
              <div className="mt-3 h-1 rounded-full bg-slate-200" />
              <div className="mt-1.5 h-1 w-4/5 rounded-full bg-slate-200" />
              <div className="mt-1.5 h-1 w-3/4 rounded-full bg-slate-200" />
            </>
          )}

          {index === 1 && !isLeft && (
            <>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {["React", "TypeScript", "UI/UX", "CSS", "Git"].map(
                  (skill, skillIndex) => (
                    <motion.span
                      key={skill}
                      initial={{ opacity: 0, scale: 0.65 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{
                        delay: section.delay + skillIndex * 0.12,
                      }}
                      className="rounded-md border border-violet-100 bg-violet-50 px-1.5 py-1 text-[6px] font-bold text-violet-700 sm:text-[8px]"
                    >
                      {skill}
                    </motion.span>
                  )
                )}
              </div>
              <div className="mt-4 space-y-2">
                <div className="h-1 rounded-full bg-slate-200" />
                <div className="h-1 w-4/5 rounded-full bg-slate-200" />
              </div>
            </>
          )}
        </motion.div>
      ))}

      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
        <div className="h-1 w-8 rounded-full bg-violet-200" />
        <span className="text-[7px] font-semibold text-slate-300">
          0{isLeft ? "1" : "2"}
        </span>
      </div>
    </motion.div>
  );
}

function AnimatedOpenResume() {
  return (
    <div className="relative mt-4 overflow-hidden rounded-2xl border border-violet-100/80 bg-linear-to-br from-[#eeeaff] via-[#f8f6ff] to-[#e8f1ff] p-3 shadow-inner dark:border-white/10 dark:from-[#19162e] dark:via-[#151a30] dark:to-[#10243a] sm:p-5">
      {/* Background decorative glow */}
      <div className="pointer-events-none absolute -left-10 top-10 h-32 w-32 rounded-full bg-violet-300/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-10 bottom-0 h-32 w-32 rounded-full bg-blue-300/30 blur-3xl" />

      {/* Floating sparkle */}
      <motion.div
        animate={{ y: [0, -9, 0], rotate: [0, 12, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute right-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-xl border border-white/80 bg-white/80 text-lg text-violet-600 shadow-lg backdrop-blur dark:border-white/10 dark:bg-slate-800"
      >
        ✦
      </motion.div>

      {/* Open book */}
      <div className="relative mx-auto w-full max-w-110">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: [0, -4, 0] }}
          transition={{
            opacity: { duration: 0.8, delay: 0.2 },
            y: { duration: 5, repeat: Infinity, ease: "easeInOut" },
          }}
          className="relative flex items-stretch justify-center"
          style={{ perspective: 1200 }}
        >
          {/* Left page */}
          <div className="relative flex min-w-0 flex-1 overflow-hidden rounded-l-md border border-slate-200/80 bg-white shadow-[-7px_8px_18px_rgba(45,35,100,0.12)]">
            <AnimatedResumePage side="left" />
          </div>

          {/* Realistic center fold */}
          <div className="relative z-10 w-0.75 shrink-0 bg-linear-to-r from-slate-300 via-white to-slate-300 shadow-[0_0_9px_rgba(30,30,70,0.2)]" />

          {/* Right page */}
          <div className="relative flex min-w-0 flex-1 overflow-hidden rounded-r-md border border-slate-200/80 bg-white shadow-[7px_8px_18px_rgba(45,35,100,0.12)]">
            <AnimatedResumePage side="right" />
          </div>
        </motion.div>

        {/* Floating editable indicator */}
        <motion.div
          initial={{ opacity: 0, scale: 0.7, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: [0, -4, 0] }}
          transition={{
            opacity: { delay: 2, duration: 0.5 },
            scale: { delay: 2, duration: 0.5 },
            y: { delay: 2.5, duration: 3, repeat: Infinity },
          }}
          className="absolute -bottom-3 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-emerald-100 bg-white px-3 py-1.5 text-[8px] font-black tracking-wider text-emerald-600 shadow-lg dark:border-emerald-400/20 dark:bg-slate-800 dark:text-emerald-300"
        >
          <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
          LIVE RESUME PREVIEW
        </motion.div>
      </div>

      {/* Animated section labels */}
      <div className="relative mt-8 grid grid-cols-4 gap-1.5">
        {resumeSections.map((section, index) => (
          <motion.div
            key={section.name}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3 + index * 0.2, duration: 0.5 }}
            className="rounded-lg border border-white/80 bg-white/75 px-1 py-2 text-center shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5"
          >
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 1.6 + index * 0.2, duration: 0.7 }}
              className={`mx-auto mb-1.5 h-1 w-5 rounded-full ${section.color}`}
            />
            <span className="text-[7px] font-black tracking-wide text-slate-600 sm:text-[9px] dark:text-slate-300">
              {section.name}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();

  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const [quickScanFile, setQuickScanFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");

  function handleQuickScan(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setFileError("Please select a PDF file to continue.");
      setQuickScanFile(null);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setFileError("Your PDF must be smaller than 10 MB.");
      setQuickScanFile(null);
      return;
    }

    setFileError("");
    setQuickScanFile(file);
  }

  function startQuickScan() {
    if (!quickScanFile) {
      setFileError("Please upload your resume PDF first.");
      return;
    }

    navigate("/upload", { state: { file: quickScanFile } });
  }

  return (
    <main className="relative min-h-screen w-full overflow-x-clip ... bg-[#f8f9ff] text-slate-900 transition-colors duration-300 dark:bg-[#080b18] dark:text-white">
      {/* NAVBAR */}
      <div className="relative z-30 w-full px-3 pt-3 sm:px-5 sm:pt-4 lg:px-7">
        <Navbar />
      </div>

      {/* HERO */}
      <section className="relative w-full px-5 pb-16 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:px-12 xl:px-16">
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div className="absolute -left-32 top-0 h-80 w-80 rounded-full bg-violet-300/30 blur-[100px] dark:bg-violet-700/20" />
          <div className="absolute -right-20 top-10 h-96 w-96 rounded-full bg-cyan-300/30 blur-[110px] dark:bg-cyan-700/20" />
          <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-pink-300/20 blur-[100px] dark:bg-pink-700/10" />
        </div>

        <div className="relative grid w-full items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          <div className="max-w-4xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-4 py-2 text-[10px] font-black tracking-[0.16em] text-violet-700 shadow-sm backdrop-blur dark:border-violet-400/20 dark:bg-white/5 dark:text-violet-300">
              <span className="text-base">✦</span>
              YOUR AI-POWERED CAREER WORKSPACE
            </div>

            
<h1 className="text-4xl font-black leading-[1.12] tracking-[-0.045em] sm:text-5xl md:text-6xl xl:text-[72px]">
  Build a Stronger Resume
  <span className="block bg-linear-to-r from-violet-600 via-blue-600 to-cyan-500 bg-clip-text text-transparent">
    and Move Your Career Forward.
  </span>
</h1>


            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg dark:text-slate-400">
              Build a standout resume, improve your ATS score, discover
              opportunities and prepare for your next big career move — all in
              one workspace.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/make-resume"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-blue-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-violet-500/25 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-500/30"
              >
                Build My Resume <span>→</span>
              </Link>

              <Link
                to="/jobs"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-6 py-4 text-sm font-bold text-slate-800 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-violet-300 dark:border-white/10 dark:bg-white/5 dark:text-white"
              >
                Explore Jobs <span>↗</span>
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span><span className="mr-2 text-emerald-500">✓</span>ATS-friendly tools</span>
              <span><span className="mr-2 text-emerald-500">✓</span>Editable templates</span>
              <span><span className="mr-2 text-emerald-500">✓</span>Free job search</span>
            </div>
          </div>

          {/* HERO DASHBOARD PREVIEW */}
          <div className="relative mx-auto w-full max-w-162.5 lg:mx-0 lg:ml-auto">
            <div className="absolute -inset-5 rounded-[36px] bg-linear-to-br from-violet-400/30 via-blue-400/20 to-cyan-300/30 blur-2xl" />

            <div className="relative rounded-[28px] border border-white/80 bg-white/80 p-4 shadow-2xl shadow-violet-900/10 backdrop-blur-xl sm:p-6 dark:border-white/10 dark:bg-[#11182b]/90">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-white/10">
                <div>
                  <p className="text-xs font-black tracking-widest text-slate-400">
                    HAMMERCV WORKSPACE
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    Career overview
                  </p>
                </div>
                <div className="rounded-xl bg-violet-100 px-3 py-2 text-xs font-bold text-violet-700 dark:bg-violet-400/10 dark:text-violet-300">
                  ✦ AI ASSISTED
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <motion.div
                  whileHover={{ y: -4, scale: 1.02 }}
                  transition={{ duration: 0.25 }}
                  className="rounded-2xl bg-linear-to-br from-violet-600 to-indigo-700 p-4 text-white shadow-lg shadow-violet-500/15"
                >
                  <p className="text-[10px] font-bold tracking-wider text-white/70">
                    RESUME BUILDER
                  </p>
                  <div className="mt-4 text-3xl font-black">01</div>
                  <p className="mt-1 text-xs text-white/70">Create your profile</p>
                </motion.div>

                <motion.div
                  whileHover={{ y: -4, scale: 1.02 }}
                  transition={{ duration: 0.25 }}
                  className="rounded-2xl bg-linear-to-br from-cyan-500 to-blue-600 p-4 text-white shadow-lg shadow-blue-500/15"
                >
                  <p className="text-[10px] font-bold tracking-wider text-white/70">
                    JOB DISCOVERY
                  </p>
                  <div className="mt-4 text-3xl font-black">02</div>
                  <p className="mt-1 text-xs text-white/70">Explore opportunities</p>
                </motion.div>
              </div>

              {/* RESUME PREVIEW - ONLY THIS AREA HAS BEEN UPGRADED */}
              <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-white">
                      Resume preview
                    </p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      Your professional story, beautifully presented
                    </p>
                  </div>
                  <span className="rounded-lg bg-emerald-100 px-2 py-1 text-[9px] font-bold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
                    EDITABLE
                  </span>
                </div>

                <AnimatedOpenResume />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                {[
                  ["✦", "AI tools"],
                  ["▤", "Templates"],
                  ["⌕", "Job search"],
                ].map(([icon, label], index) => (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.8 + index * 0.15 }}
                    whileHover={{ y: -3 }}
                    className="rounded-xl border border-slate-100 bg-white px-2 py-3 text-center shadow-sm dark:border-white/10 dark:bg-white/4"
                  >
                    <div className="text-lg text-violet-600 dark:text-violet-300">
                      {icon}
                    </div>
                    <div className="mt-1 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                      {label}
                    </div>
                  </motion.div>
                ))}
              </div>

              <p className="mt-3 text-center text-[10px] text-slate-400">
                Illustrative workspace preview
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CAREER PROGRESS DASHBOARD */}
      <section className="w-full px-5 py-14 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid gap-7 rounded-[30px] border border-violet-100 bg-linear-to-br from-white via-violet-50 to-blue-50 p-6 shadow-sm sm:p-9 lg:grid-cols-[0.9fr_1.1fr] lg:items-center dark:border-white/10 dark:from-[#11182b] dark:via-[#17152f] dark:to-[#10233a]">
          <div>
            <SectionHeading
              eyebrow="CAREER PROGRESS"
              title="Your career, in one clear view."
              description="A workspace concept for keeping your resume, job search and career preparation organised as you work towards your next opportunity."
            />
            <Link
              to="/make-resume"
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-1 hover:bg-violet-700"
            >
              Start your career journey <span>→</span>
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: "▤", title: "Resume readiness", value: "Build your resume", note: "Create and improve your CV" },
              { icon: "⌕", title: "Job applications", value: "Explore jobs", note: "Discover relevant openings" },
              { icon: "✦", title: "AI assistance", value: "Improve your profile", note: "Get help with career documents" },
              { icon: "◎", title: "Career planning", value: "Plan your next step", note: "Prepare for your next role" },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-white bg-white/90 p-5 shadow-sm dark:border-white/10 dark:bg-white/4">
                <div className="flex items-center justify-between">
                  <span className="text-xl text-violet-600 dark:text-violet-300">{item.icon}</span>
                  <span className="rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-bold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">GET STARTED</span>
                </div>
                <p className="mt-4 text-xs font-semibold text-slate-500 dark:text-slate-400">{item.title}</p>
                <p className="mt-1 text-base font-black text-slate-900 dark:text-white">{item.value}</p>
                <p className="mt-1 text-xs text-slate-400">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* QUICK SCAN */}
      <section className="w-full px-5 pb-20 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid w-full gap-5 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="relative overflow-hidden rounded-[28px] bg-linear-to-br from-[#20104c] via-[#4826a6] to-[#315de5] p-6 text-white shadow-xl shadow-violet-900/15 sm:p-9">
            <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-35 border-white/5" />
            <div className="absolute -bottom-28 right-1/3 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

            <div className="relative z-10">
              <div className="mb-4 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-black tracking-widest text-violet-100">
                FREE RESUME SCAN
              </div>
              <h2 className="text-2xl font-black sm:text-3xl">
                Give your resume a fresh start.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-7 text-white/70">
                Upload your PDF resume and get started with your resume analysis. Make your next application count.
              </p>

              <div className="mt-7 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur sm:p-5">
                <label
                  htmlFor="quick-resume-upload"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-white/40 px-4 py-7 text-center transition hover:border-white hover:bg-white/10"
                >
                  <span className="mb-3 text-3xl">⇧</span>
                  <span className="text-sm font-bold">
                    {quickScanFile ? quickScanFile.name : "Choose your resume PDF"}
                  </span>
                  <span className="mt-1 text-xs text-white/60">PDF format · Maximum 10 MB</span>
                  <input
                    id="quick-resume-upload"
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={handleQuickScan}
                    className="hidden"
                  />
                </label>

                {fileError && (
                  <p className="mt-3 text-xs font-semibold text-pink-200">{fileError}</p>
                )}

                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-xs text-white/65">
                  Free plan includes {freeCredits}.
                   </span>
                  <button
                    type="button"
                    onClick={startQuickScan}
                    className="rounded-xl bg-white px-6 py-3 text-sm font-black text-violet-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-50"
                  >
                    Analyze Resume →
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-violet-100 bg-linear-to-br from-[#f2edff] to-[#e8f4ff] p-6 sm:p-8 dark:border-violet-400/10 dark:from-[#19152f] dark:to-[#10233a]">
            <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-violet-300/30 blur-3xl dark:bg-violet-500/10" />
            <div className="relative">
              <div className="inline-flex rounded-full bg-violet-600 px-3 py-1.5 text-[10px] font-black tracking-widest text-white">PREMIUM ACCESS</div>
              <div className="mt-6 text-4xl">✦</div>
              <h3 className="mt-4 text-2xl font-black text-slate-900 dark:text-white">Ready to go further?</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
                Unlock more AI assistance and take your resume to the next level.
              </p>
            </div>

            <div className="relative mt-8 flex items-end justify-between gap-3">
              <div>
                <div className="text-4xl font-black text-violet-700 dark:text-violet-300">₹49</div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Premium · 30 days</p>
              </div>
              <Link
                to="/premium"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 via-purple-600 to-pink-500 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-purple-500/25 transition-all duration-200 hover:-translate-y-1 hover:from-violet-700 hover:via-purple-700 hover:to-pink-600 hover:text-white hover:shadow-xl hover:shadow-purple-500/35 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-purple-400/30"
              >
                Unlock Premium →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED RESUME TEMPLATES */}
      <section className="w-full bg-white px-5 py-20 sm:px-8 lg:px-12 xl:px-16 dark:bg-[#0b1020]">
        <SectionHeading
          eyebrow="FEATURED RESUME TEMPLATES"
          title="Choose a design. Build your next opportunity."
          description="Explore role-focused resume layouts. Preview the structure, select a template and continue in the resume builder."
        />

        <div className="grid w-full grid-cols-1 gap-7 sm:grid-cols-2 xl:grid-cols-3">
          {jobRoles.map((role, index) => (
            <article
              key={role.slug}
              className="group overflow-hidden rounded-3xl border border-slate-200 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-2xl hover:shadow-violet-500/10 dark:border-white/10 dark:bg-[#11182b] dark:hover:border-violet-400/40"
            >
              <ResumePreview role={role} index={index} />

              <div className="px-2 pb-2 pt-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white">{role.name}</h3>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {role.template} layout · Editable template
                    </p>
                  </div>
                  <span className="rounded-lg bg-violet-50 px-2.5 py-1.5 text-[10px] font-black text-violet-700 dark:bg-violet-400/10 dark:text-violet-300">
                    FREE
                  </span>
                </div>

                <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  A structured starting point for your {role.name.toLowerCase()} resume. Add your own details and experience in the builder.
                </p>

                <Link
                  to={`/make-resume?role=${role.slug}&template=${role.template}`}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-blue-600 px-5 py-3.5 text-sm font-black text-white shadow-md shadow-violet-500/20 transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  Use This Template <span>→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/make-resume"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition hover:border-violet-400 hover:text-violet-700 dark:border-white/10 dark:bg-white/5 dark:text-white"
          >
            Explore Resume Builder <span>→</span>
          </Link>
        </div>
      </section>

      {/* CAREER TOOLS */}
      <section className="w-full px-5 py-20 sm:px-8 lg:px-12 xl:px-16">
        <SectionHeading
          eyebrow="YOUR CAREER TOOLKIT"
          title="Everything you need to move forward."
          description="From your first resume draft to discovering your next opportunity, bring your career essentials together."
          align="center"
        />

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {careerTools.map((tool) => {
            const colorClasses: Record<string, string> = {
              violet: "bg-violet-100 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300",
              cyan: "bg-cyan-100 text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-300",
              emerald: "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300",
              pink: "bg-pink-100 text-pink-700 dark:bg-pink-400/10 dark:text-pink-300",
            };

            return (
              <Link
                key={tool.number}
                to={tool.href}
                className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-2 hover:border-violet-300 hover:shadow-xl hover:shadow-violet-500/10 dark:border-white/10 dark:bg-[#11182b]"
              >
                <div className="flex items-center justify-between">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${colorClasses[tool.color]}`}>
                    {tool.icon}
                  </div>
                  <span className="text-xs font-black text-slate-300 dark:text-slate-600">{tool.number}</span>
                </div>
                <div className="mt-6 text-[9px] font-black tracking-[0.15em] text-violet-600 dark:text-violet-300">{tool.tag}</div>
                <h3 className="mt-2 text-lg font-black text-slate-900 dark:text-white">{tool.title}</h3>
                <p className="mt-3 min-h-19.5 text-sm leading-6 text-slate-500 dark:text-slate-400">{tool.description}</p>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-bold text-slate-700 dark:border-white/10 dark:text-slate-300">
                  Open tool <span className="transition group-hover:translate-x-1">→</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ATS RESUME TIPS */}
      <section className="w-full bg-white px-5 py-20 sm:px-8 lg:px-12 xl:px-16 dark:bg-[#0b1020]">
        <SectionHeading
          eyebrow="SMARTER RESUME WRITING"
          title="Make your resume more ATS-friendly."
          description="A few practical ways to make your resume easier for applicant tracking systems and recruiters to understand."
        />

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {atsTips.map((tip) => (
            <div key={tip.number} className="rounded-[22px] border border-slate-200 bg-slate-50 p-6 transition hover:-translate-y-1 hover:border-violet-300 hover:shadow-lg dark:border-white/10 dark:bg-[#11182b]">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-black text-violet-600/20 dark:text-violet-300/30">{tip.number}</span>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-xl text-violet-700 dark:bg-violet-400/10 dark:text-violet-300">{tip.icon}</span>
              </div>
              <h3 className="mt-6 text-lg font-black text-slate-900 dark:text-white">{tip.title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">{tip.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl bg-violet-50 p-6 sm:flex-row sm:items-center dark:bg-violet-400/10">
          <div>
            <h3 className="font-black text-slate-900 dark:text-white">Want feedback on your current resume?</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Use HammerCV to get started with a resume analysis.</p>
          </div>
          <Link to="/upload" className="shrink-0 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-700">
            Analyze My Resume →
          </Link>
        </div>
      </section>

      {/* GLOBAL CAREER OPPORTUNITIES */}
      <section className="w-full px-5 py-20 sm:px-8 lg:px-12 xl:px-16">
        <SectionHeading
          eyebrow="EXPLORE GLOBAL OPPORTUNITIES"
          title="Take your career beyond borders."
          description="Explore career possibilities in the Gulf region and beyond. Choose a market to start discovering available opportunities."
        />

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {globalMarkets.map((market) => (
            <div key={market.short} className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-xl dark:border-white/10 dark:bg-[#11182b]">
              <div className="flex items-center justify-between">
                <span className="text-4xl">{market.flag}</span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[10px] font-black text-slate-500 dark:bg-white/10 dark:text-slate-300">{market.short}</span>
              </div>
              <h3 className="mt-5 text-lg font-black text-slate-900 dark:text-white">{market.country}</h3>
              <p className="mt-1 text-xs font-semibold text-violet-600 dark:text-violet-300">{market.city}</p>
              <p className="mt-4 min-h-18 text-sm leading-6 text-slate-500 dark:text-slate-400">{market.description}</p>
              <Link to="/jobs" className="mt-5 inline-flex items-center gap-2 text-sm font-black text-violet-700 transition group-hover:gap-3 dark:text-violet-300">
                Explore jobs <span>→</span>
              </Link>
            </div>
          ))}
        </div>

        <p className="mt-6 text-xs leading-6 text-slate-400">
          Job availability depends on current employer listings. These locations are career-search destinations, not a guarantee of open vacancies.
        </p>
      </section>

      {/* CAREER TIPS & GUIDES */}
      <section className="w-full bg-white px-5 py-20 sm:px-8 lg:px-12 xl:px-16 dark:bg-[#0b1020]">
        <SectionHeading
          eyebrow="CAREER TIPS & GUIDES"
          title="A little guidance goes a long way."
          description="Explore practical starting points for writing your resume, preparing for opportunities and building your career."
        />

        <div className="grid gap-5 lg:grid-cols-3">
          {careerGuides.map((guide) => (
            <article key={guide.title} className="group overflow-hidden rounded-3xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:border-violet-300 hover:shadow-xl dark:border-white/10 dark:bg-[#11182b]">
              <div className="flex h-36 items-center justify-center bg-linear-to-br from-violet-100 via-blue-50 to-cyan-100 dark:from-violet-950/60 dark:via-blue-950/40 dark:to-cyan-950/50">
                <span className="text-6xl font-black text-violet-600/60 dark:text-violet-300/60">{guide.icon}</span>
              </div>
              <div className="p-6">
                <p className="text-[10px] font-black tracking-[0.16em] text-violet-600 dark:text-violet-300">{guide.category}</p>
                <h3 className="mt-3 text-xl font-black leading-snug text-slate-900 dark:text-white">{guide.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">{guide.description}</p>
                <Link to={guide.href} className="mt-5 inline-flex items-center gap-2 text-sm font-black text-violet-700 transition group-hover:gap-3 dark:text-violet-300">
                  Get started <span>→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* CAREER LAUNCHPAD */}
      <section className="relative w-full overflow-hidden bg-[#10132a] px-5 py-20 text-white sm:px-8 lg:px-12 xl:px-16">
        <div className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-violet-600/20 blur-[100px]" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-cyan-500/15 blur-[100px]" />

        <div className="relative">
          <SectionHeading
            eyebrow="BEYOND YOUR RESUME"
            title="Build a career, not just a CV."
            description="Your professional journey doesn't stop when your resume is ready. Discover the tools HammerCV plans to bring together for your next steps."
            align="center"
          />

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {launchpadFeatures.map((feature, index) => {
              const colors = [
                "from-violet-500/20 to-indigo-500/5 border-violet-400/20",
                "from-cyan-500/20 to-blue-500/5 border-cyan-400/20",
                "from-emerald-500/20 to-teal-500/5 border-emerald-400/20",
                "from-pink-500/20 to-rose-500/5 border-pink-400/20",
              ];

              return (
                <div key={feature.title} className={`rounded-2xl border bg-linear-to-br ${colors[index]} p-6 transition duration-300 hover:-translate-y-1`}>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">{feature.icon}</span>
                    <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[9px] font-bold tracking-wider text-slate-300">PLANNED</span>
                  </div>
                  <div className="mt-6 text-[9px] font-black tracking-[0.16em] text-violet-300">{feature.tag}</div>
                  <h3 className="mt-2 text-lg font-black">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-400">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* MEMBERSHIPS */}
      <section className="w-full bg-white px-5 py-20 sm:px-8 lg:px-12 xl:px-16 dark:bg-[#0b1020]">
        <SectionHeading
          eyebrow="MEMBERSHIP PLANS"
          title="Choose how far you want to go."
          description="Start for free or unlock more AI-powered career tools with a membership that fits your goals."
          align="center"
        />

        <div className="grid w-full items-stretch gap-5 lg:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex flex-col rounded-[26px] border p-6 transition duration-300 hover:-translate-y-1 sm:p-7 ${
                plan.style === "pro"
                  ? "border-violet-500 bg-linear-to-br from-[#21104e] via-[#342078] to-[#174a86] text-white shadow-2xl shadow-violet-900/20 lg:scale-[1.02]"
                  : plan.style === "premium"
                    ? "border-violet-200 bg-linear-to-br from-violet-50 to-white shadow-lg shadow-violet-500/5 dark:border-violet-400/20 dark:from-[#17132e] dark:to-[#11182b]"
                    : "border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-[#11182b]"
              }`}
            >
              {plan.style === "premium" && (
                <div className="absolute -top-3 left-6 rounded-full bg-violet-600 px-4 py-1.5 text-[9px] font-black tracking-widest text-white shadow-lg">GREAT VALUE</div>
              )}
              {plan.style === "pro" && (
                <div className="absolute -top-3 left-6 rounded-full bg-linear-to-r from-amber-300 to-yellow-400 px-4 py-1.5 text-[9px] font-black tracking-widest text-violet-950 shadow-lg">✦ COMPLETE CAREER EXPERIENCE</div>
              )}

              <div className="mt-3">
                <p className={`text-xs font-black uppercase tracking-[0.16em] ${plan.style === "pro" ? "text-violet-200" : "text-violet-600 dark:text-violet-300"}`}>{plan.name}</p>
                <h3 className={`mt-2 text-2xl font-black ${plan.style === "pro" ? "text-white" : "text-slate-900 dark:text-white"}`}>{plan.subtitle}</h3>
                <p className={`mt-3 min-h-12 text-sm leading-6 ${plan.style === "pro" ? "text-violet-100/70" : "text-slate-500 dark:text-slate-400"}`}>{plan.description}</p>
              </div>

              <div className="mt-6 border-b border-current/10 pb-6">
                <div className="flex items-end gap-2">
                  <span className="text-4xl font-black tracking-tight">{plan.price}</span>
                  <span className={`pb-1 text-xs ${plan.style === "pro" ? "text-violet-200" : "text-slate-400"}`}>{plan.period}</span>
                </div>
                <div className={`mt-4 inline-flex rounded-xl px-3 py-2 text-xs font-bold ${plan.style === "pro" ? "bg-white/10 text-white" : "bg-violet-100 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300"}`}>
                  ✦ {plan.credits}
                </div>
              </div>

              <div className="flex-1 pt-6">
                <p className="mb-4 text-[10px] font-black tracking-[0.15em] opacity-70">WHAT'S INCLUDED</p>
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm">
                      <span className={`mt-0.5 font-black ${plan.style === "pro" ? "text-emerald-300" : "text-emerald-600 dark:text-emerald-400"}`}>✓</span>
                      <span className={plan.style === "pro" ? "text-violet-50" : "text-slate-600 dark:text-slate-300"}>{feature}</span>
                    </li>
                  ))}
                </ul>

                {plan.limitations.length > 0 && (
                  <div className="mt-6 border-t border-slate-200 pt-5 dark:border-white/10">
                    <p className="mb-3 text-[10px] font-black tracking-widest text-slate-400">NOT INCLUDED</p>
                    <ul className="space-y-2">
                      {plan.limitations.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-xs text-slate-400">
                          <span>—</span>{item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <Link
                to={plan.href}
                className={`mt-8 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-4 text-sm font-black transition duration-300 hover:-translate-y-1 ${
                  plan.style === "pro"
                    ? "bg-linear-to-r from-amber-300 to-yellow-400 text-violet-950 shadow-lg shadow-black/20 hover:from-yellow-200 hover:to-amber-300"
                    : plan.style === "premium"
                      ? "bg-linear-to-r from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-500/20 hover:shadow-xl"
                      : "border border-slate-200 bg-white text-slate-800 hover:border-violet-400 hover:text-violet-700 dark:border-white/10 dark:bg-white/5 dark:text-white"
                }`}
              >
                {plan.button} <span>→</span>
              </Link>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-xs leading-6 text-slate-400">
          Membership prices and credit allocations are displayed as configured for HammerCV. Check the Premium page for the current purchase details.
        </p>
      </section>

      {/* FINAL CTA - NO ADDITIONAL FOOTER */}
      <section className="w-full px-5 pb-20 sm:px-8 lg:px-12 xl:px-16">
        <div className="relative w-full overflow-hidden rounded-[30px] bg-linear-to-r from-violet-700 via-indigo-700 to-blue-600 px-6 py-12 text-center text-white shadow-2xl shadow-violet-900/20 sm:px-12 sm:py-16">
          <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full border-35 border-white/5" />
          <div className="absolute -bottom-32 -right-20 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="relative">
            <div className="text-3xl">✦</div>
            <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-black tracking-tight sm:text-4xl">
              Your next opportunity is waiting.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
              Build your resume, explore opportunities and take the next step towards the career you want.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/make-resume"
                className="group inline-flex items-center justify-center gap-3 rounded-xl border border-violet-300/30 bg-linear-to-r from-violet-600 via-purple-600 to-fuchsia-600 px-7 py-4 text-sm font-extrabold text-white shadow-lg shadow-purple-500/30 transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.02] hover:from-violet-700 hover:via-purple-700 hover:to-fuchsia-700 hover:shadow-xl hover:shadow-purple-500/40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-400/40"
              >
                Start Building Your Resume →
              </Link>
              <Link
                to="/jobs"
                className="rounded-xl border border-white/30 bg-white/10 px-7 py-4 text-sm font-bold text-white transition hover:-translate-y-1 hover:bg-white/20"
              >
                Find Opportunities
              </Link>
            </div>
          </div>
        </div>
  
      </section>

      {/* FLOATING BACK TO TOP BUTTON */}
      <button
        type="button"
        onClick={() =>
          window.scrollTo({
            top: 0,
            behavior: "smooth",
          })
        }
        aria-label="Back to top"
        aria-hidden={!showBackToTop}
        tabIndex={showBackToTop ? 0 : -1}
        className={`
          fixed bottom-6 right-6 z-100
          flex items-center gap-2
          rounded-full
          border border-white/20
          bg-linear-to-r from-violet-600 to-fuchsia-600
          px-5 py-3.5
          text-sm font-bold text-white
          shadow-xl shadow-violet-900/30
          transition-all duration-300 ease-out
          hover:-translate-y-1 hover:scale-105
          hover:shadow-2xl hover:shadow-violet-500/40
          focus-visible:outline-none focus-visible:ring-4
          focus-visible:ring-violet-400/50
          ${
            showBackToTop
              ? "translate-y-0 opacity-100 pointer-events-auto"
              : "translate-y-5 opacity-0 pointer-events-none"
          }
        `}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m18 15-6-6-6 6" />
        </svg>
        Back to Top
      </button>
    </main>
  );
}
