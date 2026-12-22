
import { useMemo, useState } from "react";
import { Link } from "react-router";
import Navbar from "~/components/Navbar";

const SUPPORT_EMAIL = "tp17196@gmail.com";

export const meta = () => [
  {
    title: "Help & Support | HammerCV – FAQs, Account & Payment Assistance",
  },
  {
    name: "description",
    content:
      "Get help with HammerCV's AI resume builder, resume improvement, cover letters, account access, Premium membership, payments and privacy. Find answers in our FAQs or contact support.",
  },
  { property: "og:type", content: "website" },
  { property: "og:site_name", content: "HammerCV" },
  {
    property: "og:title",
    content: "Help & Support | HammerCV",
  },
  {
    property: "og:description",
    content:
      "Find answers to common HammerCV questions about resume tools, accounts, memberships, payments and privacy. Contact our support team for assistance.",
  },
  {
    property: "og:url",
    content: "https://hammercv.vercel.app/help",
  },
  { name: "twitter:card", content: "summary" },
  {
    name: "twitter:title",
    content: "Help & Support | HammerCV",
  },
  {
    name: "twitter:description",
    content:
      "Get help with HammerCV resume tools, account access, payments and membership questions.",
  },
];

const faqs = [
  {
    category: "Account",
    question: "How do I contact HammerCV support?",
    answer: `You can contact our support team at ${SUPPORT_EMAIL}. Please explain your issue clearly and include your registered email address when relevant.`,
  },
  {
    category: "Account",
    question: "What should I do if I cannot log in?",
    answer:
      "Make sure you are using the same Google account you originally registered with. If you still cannot access your account, contact our support team with your registered email address.",
  },
  {
    category: "Account",
    question: "How can I change my profile name?",
    answer:
      "Open My Account, go to My Profile and select Edit Name. Update your name and save your changes.",
  },
  {
    category: "Resume Tools",
    question: "How does Resume Analysis work?",
    answer:
      "HammerCV analyses your resume and provides feedback to help you understand its strengths and areas that may need improvement. Upload your resume and follow the instructions in the Resume Analysis section.",
  },
  {
    category: "Resume Tools",
    question: "What if my resume analysis fails?",
    answer:
      "Try again after checking your internet connection and uploaded file. If the issue continues, contact support and include the approximate time of the error.",
  },
  {
    category: "Resume Tools",
    question: "Can I improve specific sections of my resume?",
    answer:
      "Yes. HammerCV provides resume improvement tools that help you work on selected resume sections. Available features may depend on your credits and membership.",
  },
  {
    category: "Membership & Payments",
    question: "What is the difference between Premium and Pro?",
    answer:
      "Premium and Pro are paid membership options. Pro includes Premium access and additional Pro credits. You can view the available membership options on the Premium Membership page.",
  },
  {
    category: "Membership & Payments",
    question: "What if my Premium payment is not reflected?",
    answer:
      `Please contact ${SUPPORT_EMAIL} with your registered email address, payment date and transaction reference. Never share your UPI PIN, OTP or banking password.`,
  },
  {
    category: "Membership & Payments",
    question: "Can I request a refund?",
    answer:
      `For payment or refund-related questions, contact ${SUPPORT_EMAIL} with your registered email and payment reference. Requests are reviewed according to the applicable refund policy and consumer rights.`,
  },
  {
    category: "Membership & Payments",
    question: "Will my unused credits carry over when upgrading?",
    answer:
      "When upgrading from Premium to Pro, unused Premium credits are carried over and 50 additional Pro credits are added after approval. Your existing credit balance is not reset.",
  },
  {
    category: "Privacy & Security",

    question: "How can I request deletion of my account?",
    answer:
      "You can use the Delete Account option in My Account → My Profile when the account deletion feature is available. The deletion process requires confirmation because it is permanent.",
  },
{
  category: "Privacy & Security",
  question: "What happens to my data when I delete my account?",
  answer:
    "When you delete your account, your personal profile information, saved resumes, uploaded resume files, cover letters and resume improvement data are deleted, subject to applicable legal retention requirements. Your remaining credit balances, Premium membership records, payment and transaction history, and relevant administrator activity logs may be retained separately for record-keeping, security and legal compliance.",
},

  {
    category: "Privacy & Security",
    question: "Why is payment history retained after account deletion?",
    answer:
      "Payment and transaction records are retained separately for record-keeping. Deleting your account does not mean that historical payment records are erased.",
  },
  {
    category: "Privacy & Security",
    question: "How can I report a privacy or security concern?",
    answer:
      `Email ${SUPPORT_EMAIL} with a description of your concern. Never include passwords, OTPs, UPI PINs or other confidential authentication information in your message.`,
  },
];

const categories = [
  "All Questions",
  "Account",
  "Resume Tools",
  "Membership & Payments",
  "Privacy & Security",
];

const Help = () => {
  const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};
  const [search, setSearch] = useState("");
  
  const [activeCategory, setActiveCategory] = useState("All Questions");

  const filteredFaqs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return faqs.filter((faq) => {
      const matchesCategory =
        activeCategory === "All Questions" ||
        faq.category === activeCategory;

      const matchesSearch =
        !query ||
        faq.question.toLowerCase().includes(query) ||
        faq.answer.toLowerCase().includes(query) ||
        faq.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [search, activeCategory]);

 const emailLink = `https://mail.google.com/mail/?view=cm&fs=1&to=${SUPPORT_EMAIL}&su=${encodeURIComponent(
  "HammerCV Support Request"
)}`;

  return (
    <div className="min-h-screen w-full overflow-hidden bg-[#f8f9ff] text-gray-900 dark:bg-[#080b18] dark:text-white">
      <script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
  }}
/>
      <Navbar />

      <main className="w-full pb-20">

        {/* Hero */}
        <section className="relative w-full overflow-hidden px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-10">
          <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-violet-400/20 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-32 left-1/4 h-80 w-80 rounded-full bg-blue-400/15 blur-[100px]" />

          <div className="relative overflow-hidden rounded-4xl bg-linear-to-br from-[#21113d] via-[#422078] to-[#17458f] px-6 py-12 text-center shadow-2xl shadow-violet-950/15 sm:px-10 sm:py-16 lg:px-16 lg:py-20">
            <div className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-fuchsia-400/20 blur-[90px]" />
            <div className="pointer-events-none absolute -bottom-32 left-0 h-80 w-80 rounded-full bg-blue-400/20 blur-[90px]" />

            <div className="relative mx-auto max-w-4xl">
              <Link
                to="/"
                className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-violet-100 backdrop-blur-xl transition hover:bg-white/20"
              >
                ← Back to Home
              </Link>

              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-3xl shadow-xl backdrop-blur-xl">
                💬
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.25em] text-violet-200 sm:text-sm">
                HammerCV Support Centre
              </p>

              <h1 className="mt-5 text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                How can we{" "}
                <span className="bg-linear-to-r from-violet-200 via-fuchsia-200 to-cyan-200 bg-clip-text text-transparent">
                  help you?
                </span>
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-violet-100/90 sm:text-base">
                Find answers, get account assistance and learn more about
                HammerCV. We're here to help make your resume-building
                experience easier.
              </p>

              <div className="mx-auto mt-9 flex max-w-2xl flex-col gap-3 rounded-2xl border border-white/15 bg-white/10 p-2 backdrop-blur-xl sm:flex-row">
                <span className="flex items-center justify-center px-3 text-xl text-violet-200">
                  ⌕
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setActiveCategory("All Questions");
                  }}
                  placeholder="Search questions, payments, privacy..."
                  className="min-w-0 flex-1 bg-transparent px-2 py-3 text-sm text-white outline-none placeholder:text-violet-200/70"
                />
                <button
                  type="button"
                  onClick={() => {
                    document.getElementById("faq-section")?.scrollIntoView({
                      behavior: "smooth",
                    });
                  }}
                  className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-violet-800 transition hover:bg-violet-100"
                >
                  Search FAQs →
                </button>
              </div>

              <p className="mt-5 text-xs text-violet-200/80">
                Need personal assistance? Our support email is always available.
              </p>
            </div>
          </div>
        </section>

        {/* Contact cards */}
        <section className="w-full px-4 py-5 sm:px-6 lg:px-10">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600 dark:text-violet-400">
              We're here for you
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              Get the help you need.
            </h2>
            <p className="mt-3 text-sm leading-7 text-gray-500 dark:text-gray-400 sm:text-base">
              Choose the area where you need assistance.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                icon: "👤",
                title: "Account Support",
                description:
                  "Login issues, profile updates and account-related questions.",
                subject: "HammerCV Account Support",
                color: "from-violet-500 to-indigo-600",
              },
              {
                icon: "📄",
                title: "Resume Assistance",
                description:
                  "Resume analysis, resume creation and improvement issues.",
                subject: "HammerCV Resume Assistance",
                color: "from-blue-500 to-cyan-600",
              },
              {
                icon: "💳",
                title: "Payments & Membership",
                description:
                  "Premium, Pro, credit balance and payment-related assistance.",
                subject: "HammerCV Payment Support",
                color: "from-fuchsia-500 to-purple-600",
              },
            ].map((item) => (
              <a
                key={item.title}
                href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
                  item.subject
                )}`}
                className="group rounded-3xl border border-violet-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-xl hover:shadow-violet-500/10 dark:border-white/10 dark:bg-[#111426] dark:hover:border-violet-500/30 sm:p-7"
              >
                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br ${item.color} text-2xl text-white shadow-lg`}>
                  {item.icon}
                </div>

                <h3 className="mt-6 text-lg font-extrabold">
                  {item.title}
                </h3>

                <p className="mt-3 min-h-12 text-sm leading-7 text-gray-500 dark:text-gray-400">
                  {item.description}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4 text-sm font-bold text-violet-600 dark:border-white/10 dark:text-violet-300">
                  Contact Support
                  <span className="transition group-hover:translate-x-1">→</span>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section
          id="faq-section"
          className="w-full px-4 py-16 sm:px-6 lg:px-10"
        >
          <div className="mb-9 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600 dark:text-violet-400">
                Knowledge centre
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                Frequently Asked Questions
              </h2>
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400 sm:text-base">
                Quick answers to common HammerCV questions.
              </p>
            </div>

            <span className="text-sm font-semibold text-violet-600 dark:text-violet-300">
              {filteredFaqs.length} questions found
            </span>
          </div>

          {/* FAQ category filters */}
          <div className="mb-8 flex gap-2 overflow-x-auto pb-3">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`shrink-0 rounded-full border px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
                  activeCategory === category
                    ? "border-violet-600 bg-violet-600 text-white shadow-lg shadow-violet-500/20"
                    : "border-violet-100 bg-white text-gray-600 hover:border-violet-300 hover:bg-violet-50 dark:border-white/10 dark:bg-[#111426] dark:text-gray-300 dark:hover:border-violet-500/30"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* FAQ list */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {filteredFaqs.map((faq) => (
              <details
                key={faq.question}
                className="group h-fit rounded-2xl border border-violet-100 bg-white p-5 shadow-sm transition hover:border-violet-200 hover:shadow-md dark:border-white/10 dark:bg-[#111426] dark:hover:border-violet-500/30 sm:p-6"
              >
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-bold leading-6 text-gray-900 marker:hidden dark:text-white">
                  <span>
                    <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.16em] text-violet-600 dark:text-violet-400">
                      {faq.category}
                    </span>
                    {faq.question}
                  </span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-lg text-violet-600 transition group-open:rotate-45 dark:bg-violet-500/10 dark:text-violet-300">
                    +
                  </span>
                </summary>

                <p className="mt-5 border-t border-gray-100 pt-4 text-sm leading-7 text-gray-500 dark:border-white/10 dark:text-gray-400">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>

          {filteredFaqs.length === 0 && (
            <div className="rounded-3xl border border-dashed border-violet-200 bg-white px-6 py-14 text-center dark:border-white/10 dark:bg-[#111426]">
              <div className="text-4xl">🔎</div>
              <h3 className="mt-4 text-xl font-extrabold">
                No matching questions
              </h3>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Try another search term or choose a different category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveCategory("All Questions");
                }}
                className="mt-5 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-700"
              >
                Clear Filters
              </button>
            </div>
          )}
        </section>

        {/* Privacy section */}
        <section className="w-full px-4 py-5 sm:px-6 lg:px-10">
          <div className="relative overflow-hidden rounded-3xl border border-violet-200 bg-linear-to-br from-violet-50 via-white to-blue-50 p-7 dark:border-violet-500/20 dark:from-[#17132c] dark:via-[#111426] dark:to-[#101b35] sm:p-10 lg:p-12">
            <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-violet-400/10 blur-[80px]" />

            <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-2xl dark:bg-violet-500/15">
                  🛡️
                </div>

                <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-violet-600 dark:text-violet-400">
                  Your privacy matters
                </p>

                <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                  Your account. Your information. Your control.
                </h2>

                <p className="mt-4 max-w-3xl text-sm leading-7 text-gray-600 dark:text-gray-400 sm:text-base">
                  Have questions about your personal information, uploaded
                  resumes, account deletion or retained payment records?
                  Contact our support team for assistance with privacy-related
                  requests.
                </p>
              </div>

              <div className="lg:col-span-4">
                <div className="rounded-2xl border border-violet-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/4">
                  <p className="text-sm font-bold">
                    Privacy & Security Support
                  </p>
                  <p className="mt-2 break-all text-sm text-violet-600 dark:text-violet-300">
                    {SUPPORT_EMAIL}
                  </p>
                  <a
                    href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
                      "HammerCV Privacy Request"
                    )}`}
                    className="mt-5 flex w-full items-center justify-center rounded-xl bg-linear-to-r from-violet-600 to-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/15 transition hover:-translate-y-0.5"
                  >
                    Contact Privacy Support →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="w-full px-4 pb-5 pt-16 sm:px-6 lg:px-10">
          <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-[#28144d] via-[#51258d] to-[#17458f] px-6 py-12 text-center text-white shadow-xl shadow-violet-950/15 sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute -left-20 -top-28 h-64 w-64 rounded-full bg-fuchsia-400/20 blur-[90px]" />
            <div className="pointer-events-none absolute -bottom-28 -right-16 h-64 w-64 rounded-full bg-blue-400/25 blur-[90px]" />

            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-violet-200">
                Still need assistance?
              </p>

              <h2 className="mt-4 text-3xl font-black sm:text-4xl">
                We're just an email away.
              </h2>

              <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-violet-100 sm:text-base">
                Tell us what you need help with. Our support team will be
                happy to assist you.
              </p>

             <a
  href={emailLink}
  target="_blank"
  rel="noopener noreferrer"
  className="mt-8 inline-flex items-center justify-center rounded-xl border border-white/30 bg-[#ffffff] px-7 py-3.5 text-sm font-extrabold text-[#3b1b70]! shadow-lg transition hover:-translate-y-1 hover:bg-[#ede5ff]"
>
  ✉ Email HammerCV Support
</a>

              <p className="mt-5 break-all text-sm font-semibold text-violet-200">
                {SUPPORT_EMAIL}
              </p>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
};

export default Help;
