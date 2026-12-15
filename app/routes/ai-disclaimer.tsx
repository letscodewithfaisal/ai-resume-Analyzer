
import type { ReactNode } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/ai-disclaimer";
import Navbar from "~/components/Navbar";
import Footer from "~/components/Footer";

export const meta: Route.MetaFunction = () => [
  { title: "AI & Resume Disclaimer | HammerCV" },
  {
    name: "description",
    content:
      "Understand HammerCV's AI-generated resume suggestions, limitations, accuracy, and user responsibilities.",
  },
];

type PolicySectionProps = {
  number: string;
  title: string;
  children: ReactNode;
};

function PolicySection({
  number,
  title,
  children,
}: PolicySectionProps) {
  return (
    <section className="rounded-2xl border border-white/10 bg-[#100d1d]/80 p-5 shadow-lg shadow-black/10 transition-colors hover:border-violet-500/30 sm:p-7">
      <div className="mb-4 flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10 text-sm font-bold text-violet-300">
          {number}
        </span>

        <h2 className="pt-1 text-lg font-semibold tracking-tight text-white sm:text-xl">
          {title}
        </h2>
      </div>

      <div className="space-y-3 text-sm leading-7 text-gray-400 sm:text-[15px]">
        {children}
      </div>
    </section>
  );
}

export default function AiDisclaimer() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#090713] text-white">
      <Navbar />

      <main className="relative w-full">
        {/* Background effects */}
        <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-violet-700/10 blur-[130px]" />
        <div className="pointer-events-none absolute -right-40 top-162.5 h-96 w-96 rounded-full bg-blue-600/10 blur-[130px]" />

        <div className="relative w-full px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:px-10 xl:px-14 2xl:px-20">
          {/* Page heading */}
          <div className="mb-10 w-full">
            <Link
              to="/legal"
              className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-gray-400 transition hover:text-violet-300"
            >
              <span aria-hidden="true">←</span>
              Back to Legal Centre
            </Link>

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">
              <span className="h-2 w-2 rounded-full bg-violet-400" />
              HammerCV Policies
            </div>

            <h1 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              AI & Resume{" "}
              <span className="bg-linear-to-r from-violet-400 via-fuchsia-400 to-blue-400 bg-clip-text text-transparent">
                Disclaimer
              </span>
            </h1>

            <p className="max-w-5xl text-sm leading-7 text-gray-400 sm:text-base">
              Learn how HammerCV uses artificial intelligence, understand
              the limitations of AI-generated content, and know what to
              review before using or sharing your resume and cover letters.
            </p>

            <p className="mt-4 text-xs text-gray-500">
              Effective date: December 15, 2026
            </p>
          </div>

          {/* Important notice */}
          <div className="mb-8 rounded-2xl border border-violet-400/20 bg-linear-to-r from-violet-500/10 via-fuchsia-500/5 to-blue-500/10 p-5 sm:p-6">
            <h2 className="mb-2 text-base font-semibold text-white">
              Important: AI-generated content requires your review
            </h2>
            <p className="text-sm leading-7 text-gray-300">
              HammerCV uses AI to assist with career-related tasks. AI
              suggestions are not guaranteed to be accurate, complete,
              suitable for every job, or successful in securing employment.
              Always review and verify generated content before using it.
            </p>
          </div>

          {/* Policy sections */}
          <div className="grid w-full grid-cols-1 gap-5 lg:grid-cols-2">
            <PolicySection number="01" title="Purpose of HammerCV AI Features">
              <p>
                HammerCV provides AI-powered tools designed to assist users
                with resume analysis, resume improvement, professional
                writing, and other career-related activities.
              </p>
              <p>
                These tools are intended to support users in preparing and
                improving their career documents. They do not replace your
                own judgment, professional advice, or independent
                verification.
              </p>
            </PolicySection>

            <PolicySection number="02" title="AI-Powered Resume Analysis">
              <p>
                HammerCV may analyse uploaded resumes and provide feedback
                about areas such as structure, formatting, professional
                presentation, skills, experience, and potential ATS
                compatibility.
              </p>
              <p>
                Analysis results are automated suggestions based on the
                information available to the AI system. They may overlook
                relevant details, misunderstand context, or identify issues
                incorrectly.
              </p>
              <p>
                An analysis score or recommendation should not be treated
                as an official assessment or a guarantee of how an employer
                or recruitment system will evaluate your resume.
              </p>
            </PolicySection>

            <PolicySection number="03" title="AI Resume Improvements">
              <p>
                HammerCV may generate rewritten summaries, work experience
                descriptions, skills, project descriptions, and other
                resume sections.
              </p>
              <p>
                AI-generated improvements are suggestions. You are
                responsible for checking that the revised content accurately
                represents your actual qualifications, responsibilities,
                achievements, and experience.
              </p>
              <p>
                Do not submit an improved resume without reviewing every
                section and correcting anything that is inaccurate or
                misleading.
              </p>
            </PolicySection>

            <PolicySection number="04" title="AI-Generated Cover Letters">
              <p>
                HammerCV may generate cover letters using information you
                provide, such as job titles, company names, job descriptions,
                and optional resume information.
              </p>
              <p>
                Generated letters may contain generic wording, incorrect
                assumptions, missing details, or statements that do not
                accurately reflect your background.
              </p>
              <p>
                You should review and personalise each cover letter before
                sending it to an employer or recruiter.
              </p>
            </PolicySection>

            <PolicySection number="05" title="Accuracy and AI Limitations">
              <p>
                Artificial intelligence systems can produce incorrect,
                incomplete, outdated, inconsistent, or misleading
                information. This is sometimes described as an AI
                hallucination.
              </p>
              <p>
                HammerCV does not guarantee that every generated suggestion
                will be factually correct, grammatically perfect, relevant
                to your circumstances, or appropriate for a particular
                application.
              </p>
              <p>
                AI output may also vary when similar information is submitted
                at different times.
              </p>
            </PolicySection>

            <PolicySection number="06" title="No Guarantee of Employment">
              <p>
                HammerCV is a career-document assistance platform. It does
                not provide or guarantee employment, interviews, job offers,
                salary increases, recruiter responses, or successful
                applications.
              </p>
              <p>
                Improving a resume or cover letter does not guarantee that
                an employer will shortlist or select you.
              </p>
              <p>
                Hiring decisions are made by employers and recruitment
                organisations based on their own requirements and
                evaluation processes.
              </p>
            </PolicySection>

            <PolicySection number="07" title="ATS Compatibility Disclaimer">
              <p>
                HammerCV may provide suggestions intended to improve resume
                readability and compatibility with applicant tracking
                systems (ATS).
              </p>
              <p>
                Different employers and recruitment platforms may use
                different systems, configurations, screening criteria, and
                evaluation methods.
              </p>
              <p>
                Therefore, HammerCV cannot guarantee that a resume will
                pass an ATS screening, receive a particular score, or be
                selected for further consideration.
              </p>
            </PolicySection>

            <PolicySection number="08" title="Third-Party AI Technology">
              <p>
                HammerCV uses third-party AI technology, including Google's
                Gemini API, to support certain AI-powered features.
              </p>
              <p>
                AI processing may depend on the availability, performance,
                policies, and technical limitations of these external
                services.
              </p>
              <p>
                Third-party services may change their models, capabilities,
                availability, or terms. HammerCV does not control the
                operation of external AI providers.
              </p>
              <p>
                Please review our{" "}
                <Link
                  to="/privacy"
                  className="font-medium text-violet-300 hover:text-violet-200"
                >
                  Privacy Policy
                </Link>{" "}
                for information about how information is handled during
                AI processing.
              </p>
            </PolicySection>

            <PolicySection number="09" title="Your Responsibility for Resume Content">
              <p>
                You are responsible for ensuring that all information in
                your uploaded, generated, or improved resume is truthful,
                accurate, and supported by your actual experience.
              </p>
              <p>
                You must not use AI-generated content to fabricate
                qualifications, employment history, education, certifications,
                skills, achievements, or professional experience.
              </p>
              <p>
                You should remove or correct any AI-generated statement
                that does not accurately describe you.
              </p>
            </PolicySection>

            <PolicySection number="10" title="Intellectual Property and User Materials">
              <p>
                You are responsible for ensuring that you have the necessary
                rights or permissions to upload and process any resume,
                document, text, or other material submitted to HammerCV.
              </p>
              <p>
                Do not upload confidential documents, personal information
                belonging to others, or copyrighted material unless you
                have the appropriate authority to do so.
              </p>
              <p>
                Your use of generated content remains subject to the
                applicable Terms & Conditions and relevant third-party
                rights.
              </p>
            </PolicySection>

            <PolicySection number="11" title="Privacy and Personal Information">
              <p>
                Resumes and career documents may contain personal information,
                including contact details, employment history, education,
                and professional qualifications.
              </p>
              <p>
                You should only upload information that you are comfortable
                submitting for the requested service.
              </p>
              <p>
                HammerCV handles information according to its{" "}
                <Link
                  to="/privacy"
                  className="font-medium text-violet-300 hover:text-violet-200"
                >
                  Privacy Policy
                </Link>
                . Please read that policy to understand the collection,
                processing, storage, and handling of your information.
              </p>
            </PolicySection>

            <PolicySection number="12" title="AI Availability and Technical Errors">
              <p>
                AI-powered features may occasionally experience delays,
                interruptions, unexpected results, processing failures, or
                temporary unavailability.
              </p>
              <p>
                Results may also be affected by document quality, unsupported
                file formats, incomplete input, file size, network conditions,
                or third-party service availability.
              </p>
              <p>
                If an eligible AI operation fails after credits have been
                deducted, you may contact support to request a review under
                our{" "}
                <Link
                  to="/refund-policy"
                  className="font-medium text-violet-300 hover:text-violet-200"
                >
                  Refund & Cancellation Policy
                </Link>
                .
              </p>
            </PolicySection>

            <PolicySection number="13" title="No Professional or Legal Advice">
              <p>
                Content generated by HammerCV is provided for general
                career-document assistance and informational purposes.
              </p>
              <p>
                It should not be treated as legal, immigration, financial,
                employment-law, or other professional advice.
              </p>
              <p>
                For decisions requiring specialist knowledge, seek advice
                from an appropriately qualified professional.
              </p>
            </PolicySection>

            <PolicySection number="14" title="Limitation of Responsibility">
              <p>
                To the extent permitted by applicable law, HammerCV is not
                responsible for decisions made solely on the basis of
                unverified AI-generated content or for employment outcomes
                determined by third parties.
              </p>
              <p>
                You remain responsible for reviewing, editing, verifying,
                and approving all content before using it.
              </p>
              <p>
                Nothing in this disclaimer excludes liability or consumer
                rights that cannot legally be excluded under applicable law.
              </p>
            </PolicySection>

            <PolicySection number="15" title="Changes to This Disclaimer">
              <p>
                HammerCV may update this disclaimer when its AI features,
                technology providers, platform functionality, or legal
                requirements change.
              </p>
              <p>
                Updated versions will be published on this page with a
                revised effective date where appropriate.
              </p>
              <p>
                Continued use of HammerCV is subject to the applicable
                updated policies and terms.
              </p>
            </PolicySection>

            <PolicySection number="16" title="Contact and Support">
              <p>
                If you have questions about AI-generated content, resume
                improvements, or this disclaimer, please contact HammerCV
                support.
              </p>

              <div className="rounded-xl border border-white/10 bg-white/3 p-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Support email
                </p>
                <a
                  href="mailto:tp17196@gmail.com"
                  className="break-all font-semibold text-violet-300 transition hover:text-violet-200"
                >
                  tp17196@gmail.com
                </a>
              </div>
            </PolicySection>
          </div>

          {/* Related documents */}
          <div className="mt-10 rounded-2xl border border-white/10 bg-[#100d1d]/80 p-5 sm:p-7">
            <h2 className="mb-3 text-lg font-semibold text-white">
              Related Legal Documents
            </h2>

            <p className="mb-5 text-sm leading-7 text-gray-400">
              Explore other HammerCV policies to understand your account,
              personal data, membership payments, and platform usage.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/legal"
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white"
              >
                Legal Centre →
              </Link>

              <Link
                to="/privacy"
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white"
              >
                Privacy Policy →
              </Link>

              <Link
                to="/terms"
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white"
              >
                Terms & Conditions →
              </Link>

              <Link
                to="/refund-policy"
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white"
              >
                Refund Policy →
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
