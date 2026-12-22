
import { Link } from "react-router";
import Navbar from "~/components/Navbar";
import Footer from "~/components/Footer";

const legalDocuments = [
  {
    number: "01",
    icon: "🔒",
    title: "Privacy Policy",
    description:
      "Learn how HammerCV collects, uses, stores, and protects your personal information, resumes, and account data.",
    label: "Privacy & Data Protection",
    path: "/privacy",
  },
  {
    number: "02",
    icon: "📄",
    title: "Terms & Conditions",
    description:
      "Understand the rules for using HammerCV, account responsibilities, memberships, credits, and platform services.",
    label: "Platform Terms",
    path: "/terms",
  },
  {
    number: "03",
    icon: "💳",
    title: "Refund & Cancellation Policy",
    description:
      "Review membership cancellation, payment terms, credit expiry, and how failed AI operations are handled.",
    label: "Payments & Membership",
    path: "/refund-policy",
  },
  {
    number: "04",
    icon: "🤖",
    title: "AI & Resume Disclaimer",
    description:
      "Understand the limitations of AI-generated content and why you should review your resume before using it.",
    label: "AI Transparency",
    path: "/ai-disclaimer",
  },
  {
    number: "05",
    icon: "🍪",
    title: "Cookie Policy",
    description:
      "Learn about cookies and similar technologies that may support website functionality and your experience.",
    label: "Website Technology",
    path: "/cookies",
  },
  {
    number: "06",
    icon: "💬",
    title: "Help & Contact",
    description:
      "Have a question or need assistance? Get in touch with HammerCV support for help with your account and services.",
    label: "Customer Support",
    path: "/help",
  },
];

export const meta = () => [
  {
    title: "Legal Centre | Privacy, Terms & Policies | HammerCV",
  },
  {
    name: "description",
    content:
      "Explore HammerCV's official Privacy Policy, Terms and Conditions, Refund and Cancellation Policy, AI Disclaimer and Cookie Policy. Find important information about your account, data protection, memberships and payments.",
  },
  { property: "og:type", content: "website" },
  { property: "og:site_name", content: "HammerCV" },
  {
    property: "og:title",
    content: "Legal Centre | HammerCV",
  },
  {
    property: "og:description",
    content:
      "Access HammerCV's official policies covering privacy, account security, memberships, payments, cookies and AI-generated content.",
  },
  {
    property: "og:url",
    content: "https://hammercv.vercel.app/legal",
  },
  { name: "twitter:card", content: "summary" },
  {
    name: "twitter:title",
    content: "Legal Centre | HammerCV",
  },
  {
    name: "twitter:description",
    content:
      "Read HammerCV's official privacy, membership, refund, AI disclaimer and cookie policies.",
  },
];

const Legal = () => {
  return (
    <div className="min-h-screen w-full overflow-hidden bg-[#090713] text-white">
      <Navbar />

      <main className="relative w-full">
        {/* Background effects */}
        <div className="pointer-events-none absolute -top-40 left-[5%] h-80 w-80 rounded-full bg-purple-600/15 blur-[120px]" />
        <div className="pointer-events-none absolute right-0 top-96 h-96 w-96 rounded-full bg-blue-600/10 blur-[130px]" />
        <div className="pointer-events-none absolute bottom-20 left-[35%] h-80 w-80 rounded-full bg-indigo-600/10 blur-[130px]" />

        {/* Hero section */}
        <section className="relative w-full px-4 pb-14 pt-16 sm:px-6 sm:pb-16 sm:pt-20 lg:px-10 xl:px-14">
          <div className="w-full text-center">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-purple-500/25 bg-purple-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-purple-300">
              <span>✦</span>
              HammerCV Information
            </div>

            <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
              Legal{" "}
              <span className="bg-linear-to-r from-purple-400 via-fuchsia-400 to-blue-400 bg-clip-text text-transparent">
                Centre
              </span>
            </h1>

            <p className="mx-auto mt-6 w-full text-sm leading-7 text-gray-400 sm:text-base sm:leading-8">
              Transparency and trust matter to us. Explore the policies and
              important information about HammerCV, your account, personal
              data, memberships, and the services we provide.
            </p>

            <div className="mt-9 flex flex-wrap justify-center gap-3">
              {[
                "Privacy & Security",
                "Membership Terms",
                "AI Transparency",
              ].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/10 bg-white/4 px-4 py-2 text-xs font-medium text-gray-300"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Legal documents */}
        <section className="relative w-full px-4 pb-16 sm:px-6 sm:pb-20 lg:px-10 xl:px-14">
          <div className="w-full">
            <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple-400">
                  Important information
                </p>

                <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                  Policies & Documents
                </h2>
              </div>

              <p className="text-sm leading-6 text-gray-500 sm:max-w-md sm:text-right">
                Please take a moment to review the policies that apply when
                using HammerCV.
              </p>
            </div>

            <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {legalDocuments.map((document) => (
                <Link
                  key={document.path}
                  to={document.path}
                  className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-purple-500/40 hover:bg-white/6 hover:shadow-xl hover:shadow-purple-950/20 sm:p-6"
                >
                  <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-purple-500/0 blur-3xl transition-all duration-500 group-hover:bg-purple-500/15" />

                  <div className="relative flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-purple-500/20 bg-purple-500/10 text-2xl">
                      {document.icon}
                    </div>

                    <span className="text-sm font-bold tracking-widest text-gray-600">
                      {document.number}
                    </span>
                  </div>

                  <div className="relative mt-6 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-purple-400">
                      {document.label}
                    </p>

                    <h3 className="mt-3 text-lg font-bold text-white transition-colors group-hover:text-purple-300">
                      {document.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-gray-400">
                      {document.description}
                    </p>
                  </div>

                  <div className="relative mt-7 flex items-center justify-between border-t border-white/10 pt-5">
                    <span className="text-sm font-semibold text-gray-300 transition-colors group-hover:text-purple-300">
                      Read document
                    </span>

                    <span className="text-lg text-purple-400 transition-transform duration-300 group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Contact section */}
        <section className="relative w-full px-4 pb-16 sm:px-6 sm:pb-20 lg:px-10 xl:px-14">
          <div className="w-full overflow-hidden rounded-3xl border border-purple-500/20 bg-linear-to-br from-purple-500/12 via-white/[0.035] to-blue-500/10 p-6 sm:p-8 lg:p-10">
            <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
              <div className="w-full lg:flex-1">
                <div className="text-xs font-bold uppercase tracking-[0.2em] text-purple-300">
                  Need assistance?
                </div>

                <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                  We're here to help.
                </h2>

                <p className="mt-4 text-sm leading-7 text-gray-400">
                  If you have questions about our policies, your account,
                  memberships, or any HammerCV service, please contact our
                  support team.
                </p>
              </div>

              <div className="shrink-0">
                <Link
                  to="/help"
                  className="inline-flex items-center justify-center gap-3 rounded-xl bg-linear-to-r from-purple-600 to-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-purple-950/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-purple-500/20"
                >
                  Help & Contact
                  <span>→</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Legal;
