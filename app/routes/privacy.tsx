
import { Link } from "react-router";
import Navbar from "~/components/Navbar";
import Footer from "~/components/Footer";

export const meta = () => [
  {
    title: "Privacy Policy | Data Protection & Privacy | HammerCV",
  },
  {
    name: "description",
    content:
      "Read HammerCV's Privacy Policy to understand how we collect, use, store and protect your personal information, resumes, account details and payment records when you use our AI-powered career tools.",
  },
  { property: "og:type", content: "website" },
  { property: "og:site_name", content: "HammerCV" },
  {
    property: "og:title",
    content: "Privacy Policy | HammerCV",
  },
  {
    property: "og:description",
    content:
      "Learn how HammerCV handles personal information, resume data, AI processing, account security, payment records and account deletion.",
  },
  {
    property: "og:url",
    content: "https://hammercv.vercel.app/privacy",
  },
  { name: "twitter:card", content: "summary" },
  {
    name: "twitter:title",
    content: "Privacy Policy | HammerCV",
  },
  {
    name: "twitter:description",
    content:
      "Understand how HammerCV collects, uses and protects your personal and professional information.",
  },
];

const Privacy = () => {
  const lastUpdated = "14 December 2026";
  const supportEmail = "tp17196@gmail.com";

  return (
    <div className="min-h-screen w-full overflow-hidden bg-[#090713] text-white">
      <Navbar />

      <main className="relative w-full">
        {/* Background effects */}
        <div className="pointer-events-none absolute -top-40 left-[5%] h-80 w-80 rounded-full bg-purple-600/15 blur-[120px]" />
        <div className="pointer-events-none absolute right-0 top-[35%] h-96 w-96 rounded-full bg-blue-600/10 blur-[130px]" />

        {/* Header */}
        <section className="relative w-full px-4 pb-12 pt-16 sm:px-6 sm:pt-20 lg:px-10 xl:px-14">
          <div className="w-full">
            <Link
              to="/legal"
              className="inline-flex items-center gap-2 text-sm text-gray-400 transition-colors hover:text-purple-300"
            >
              <span>←</span>
              Back to Legal Centre
            </Link>

            <div className="mt-9 inline-flex items-center gap-2 rounded-full border border-purple-500/25 bg-purple-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-purple-300">
              <span>🔒</span>
              Privacy & Data Protection
            </div>

            <h1 className="mt-6 text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
              Privacy{" "}
              <span className="bg-linear-to-r from-purple-400 via-fuchsia-400 to-blue-400 bg-clip-text text-transparent">
                Policy
              </span>
            </h1>

            <p className="mt-6 w-full text-sm leading-7 text-gray-400 sm:text-base sm:leading-8">
              Your privacy matters. This policy explains how HammerCV handles
              your personal information when you visit our website, create an
              account, upload a resume, or use our AI-powered career tools.
            </p>

            <p className="mt-5 text-xs text-gray-500">
              Last updated: {lastUpdated}
            </p>
          </div>
        </section>

        {/* Policy content */}
        <section className="relative w-full px-4 pb-16 sm:px-6 sm:pb-20 lg:px-10 xl:px-14">
          <div className="w-full space-y-6 sm:space-y-7">

            {/* Introduction */}
            <PolicySection number="01" title="Introduction">
              <p>
                HammerCV is an AI-powered resume analysis and career workspace
                operated by Faisal Siddiqui as an individual operator.
              </p>
              <p>
                This Privacy Policy explains what information we collect, why
                we collect it, how it is used, when it may be shared, and the
                choices available to you.
              </p>
              <p>
                By using HammerCV, you acknowledge that you have read this
                policy. Where applicable law requires consent for a particular
                processing activity, we will seek that consent separately.
              </p>
              <p>
                HammerCV is initially intended for users in India. If the
                service expands to other countries, this policy may be updated
                to explain the relevant arrangements.
              </p>
            </PolicySection>

            {/* Information collected */}
            <PolicySection number="02" title="Information We Collect">
              <h3 className="font-semibold text-white">
                A. Account information
              </h3>
              <p>
                When you register or use an account, we may collect information
                such as your name, email address, authentication details, and
                account identifiers.
              </p>

              <h3 className="mt-5 font-semibold text-white">
                B. Resume and career information
              </h3>
              <p>
                When you use our career tools, you may provide information
                contained in resumes, including your employment history,
                education, skills, projects, certifications, contact details,
                and other professional information.
              </p>
              <p>
                We may also process job descriptions, job titles, company
                names, cover-letter inputs, and other information you submit
                when using our tools.
              </p>

              <h3 className="mt-5 font-semibold text-white">
                C. Membership and payment information
              </h3>
              <p>
                We may maintain records relating to your membership plan,
                payment submissions, transaction references, credit balances,
                credit usage, membership activation, and expiry.
              </p>
              <p>
                Payment credentials such as full card numbers or banking
                passwords should not be submitted through HammerCV forms.
                Payment processing may be handled by an external payment
                provider, where applicable.
              </p>

              <h3 className="mt-5 font-semibold text-white">
                D. Technical information
              </h3>
              <p>
                When you access HammerCV, technical information may be
                processed, such as browser type, device information, IP
                address, timestamps, diagnostic information, and security
                events, where available through our hosting and infrastructure
                services.
              </p>
            </PolicySection>

            {/* Use of information */}
            <PolicySection number="03" title="How We Use Your Information">
              <p>We may use your information to:</p>
              <ul>
                <li>Create and manage your account.</li>
                <li>Authenticate users and protect account access.</li>
                <li>Analyze resumes and provide AI-generated suggestions.</li>
                <li>Generate or improve resumes and cover letters.</li>
                <li>Provide career-related tools and services.</li>
                <li>Manage membership plans, credits, and payment records.</li>
                <li>Respond to support requests and user enquiries.</li>
                <li>Maintain platform functionality and improve reliability.</li>
                <li>
                  Detect fraud, misuse, security incidents, and unauthorized
                  activity.
                </li>
                <li>Meet applicable legal and regulatory obligations.</li>
              </ul>
            </PolicySection>

            {/* AI processing */}
            <PolicySection number="04" title="AI Processing and Google Gemini">
              <p>
                HammerCV uses Google Gemini AI services to provide certain
                resume analysis, resume improvement, and cover-letter
                generation features.
              </p>
              <p>
                When you request an AI-powered feature, relevant information
                that you submit may be sent to Google's AI services for
                processing. This may include resume text, professional
                experience, skills, job descriptions, and other information
                needed to complete your request.
              </p>
              <p>
                AI processing is performed according to the Google service,
                account configuration, applicable terms, and data-processing
                arrangements in effect when the request is made.
              </p>
              <p>
                Google's handling of submitted information may differ depending
                on the API service, billing status, and applicable terms. We
                will not claim that prompts and responses are excluded from
                Google's product-improvement processes unless our actual
                service configuration and applicable terms support that
                statement.
              </p>
              <p>
                You should avoid submitting sensitive personal information
                that is not necessary for the resume or career service you are
                using.
              </p>
            </PolicySection>

            {/* Service providers */}
            <PolicySection number="05" title="Third-Party Services">
              <p>
                HammerCV relies on third-party infrastructure and service
                providers to operate its platform. Depending on the feature
                being used, these may include:
              </p>
              <ul>
                <li>
                  <strong>Supabase:</strong> Authentication, database
                  functionality, and file storage.
                </li>
                <li>
                  <strong>Google:</strong> Gemini AI processing and related
                  Google Cloud services.
                </li>
                <li>
                  <strong>Vercel:</strong> Website hosting and deployment,
                  where used.
                </li>
                <li>
                  <strong>Payment providers:</strong> Payment processing and
                  transaction handling, where applicable.
                </li>
              </ul>
              <p>
                These providers may process information on our behalf or
                independently under their own applicable terms and privacy
                policies. We do not control the privacy practices of
                independent third-party services.
              </p>
            </PolicySection>

            {/* Sharing */}
            <PolicySection number="06" title="When We May Share Information">
              <p>
                We do not sell your personal information as a business
                practice. We may disclose relevant information in limited
                circumstances, including:
              </p>
              <ul>
                <li>
                  To service providers when necessary to operate HammerCV.
                </li>
                <li>
                  When required by applicable law, court orders, or lawful
                  government requests.
                </li>
                <li>
                  To investigate suspected fraud, abuse, or security incidents.
                </li>
                <li>
                  To protect the rights, safety, and security of users or the
                  platform.
                </li>
                <li>
                  In connection with a business restructuring or transfer,
                  subject to applicable legal requirements.
                </li>
              </ul>
            </PolicySection>

            {/* Security */}
            <PolicySection number="07" title="Data Security">
              <p>
                We use reasonable technical and organizational measures
                intended to protect information against unauthorized access,
                alteration, disclosure, or destruction.
              </p>
              <p>
                These measures may include authentication controls, access
                restrictions, secure connections, and appropriate database
                and storage permissions.
              </p>
              <p>
                However, no website, internet transmission, or electronic
                storage system can be guaranteed to be completely secure.
                Users should also protect their passwords and account access.
              </p>
            </PolicySection>

            {/* Retention */}
            <PolicySection number="08" title="Data Retention">
              <p>
                We retain personal information for as long as reasonably
                necessary to provide the services, manage accounts, resolve
                disputes, maintain security, and meet applicable legal
                obligations.
              </p>
              <p>
                Resume files and related content are generally retained while
                needed to provide the requested services or until you delete
                them or request account deletion, subject to applicable
                retention requirements.
              </p>
              <p>
                Certain payment, credit, membership, transaction, and
                administrative records may be retained after account deletion
                where necessary for accounting, financial records, fraud
                prevention, security, dispute resolution, or legal compliance.
              </p>
              <p>
                We aim to restrict access to retained records and, where
                appropriate and technically feasible, remove or separate
                information that directly identifies the deleted account.
                Retention does not mean that the deleted user can continue to
                access those records through their former account.
              </p>
            </PolicySection>

            {/* Account deletion */}
            <PolicySection number="09" title="Account Deletion">
              <p>
                You may request permanent deletion of your HammerCV account
                through the account deletion functionality provided on the
                platform, where available.
              </p>
              <p>When an account deletion request is completed, we intend to:</p>
              <ul>
                <li>Delete the account's personal profile information.</li>
                <li>
                  Delete uploaded resume files and associated stored files.
                </li>
                <li>
                  Delete saved resume content and related improvements.
                </li>
                <li>
                  Delete saved cover letters and other associated personal
                  content.
                </li>
                <li>Delete the associated authentication account.</li>
              </ul>
              <p>
                We may retain credit balance records, membership history,
                payment and transaction records, and necessary administrative
                or security records for the purposes explained in this policy.
                These retained records will not remain available through the
                deleted user's account.
              </p>
              <p>
                Some information may remain temporarily in protected backups
                or be retained where required by law. Such information will be
                handled according to applicable retention requirements.
              </p>
              <p>
                Account deletion does not automatically reverse completed
                payments or create an entitlement to a monetary refund.
                Applicable statutory rights remain unaffected.
              </p>
            </PolicySection>

            {/* User rights */}
            <PolicySection number="10" title="Your Privacy Rights">
              <p>Subject to applicable law, you may have rights to:</p>
              <ul>
                <li>
                  Request information about personal data being processed.
                </li>
                <li>
                  Request correction or updating of inaccurate information.
                </li>
                <li>
                  Request deletion of personal information where applicable.
                </li>
                <li>
                  Withdraw consent where processing is based on consent.
                </li>
                <li>Raise a grievance or privacy-related complaint.</li>
                <li>
                  Exercise any additional rights provided by applicable law.
                </li>
              </ul>
              <p>
                To submit a privacy request, contact us using the details
                provided below. We may need to verify your identity before
                responding to certain requests.
              </p>
            </PolicySection>

            {/* Children */}
            <PolicySection number="11" title="Children's Privacy">
              <p>
                HammerCV is designed for people seeking resume and career
                assistance and is not intended to be used independently by
                children.
              </p>
              <p>
                If you believe a child has provided personal information
                without the required authorization, please contact us so that
                we can review the matter and take appropriate action under
                applicable law.
              </p>
            </PolicySection>

            {/* International processing */}
            <PolicySection number="12" title="Data Processing and Transfers">
              <p>
                Our service providers may process or store information on
                infrastructure located in different regions or countries,
                depending on their service configuration.
              </p>
              <p>
                Where personal information is processed or transferred across
                borders, we will take steps required by applicable Indian law
                and other applicable legal requirements.
              </p>
            </PolicySection>

            {/* Cookies */}
            <PolicySection number="13" title="Cookies and Similar Technologies">
              <p>
                HammerCV may use cookies or similar technologies where needed
                for website functionality, authentication, security, and user
                experience.
              </p>
              <p>
                The specific cookies and technologies used depend on the
                services and integrations enabled on the website.
              </p>
              <p>
                For further information, please read our{" "}
                <Link
                  to="/cookies"
                  className="font-semibold text-purple-300 transition-colors hover:text-purple-200"
                >
                  Cookie Policy
                </Link>.
              </p>
            </PolicySection>

            {/* Changes */}
            <PolicySection number="14" title="Changes to This Policy">
              <p>
                We may update this Privacy Policy when our services, technology,
                legal obligations, or data practices change.
              </p>
              <p>
                The latest version will be published on this page with an
                updated date. Where required by law, we will provide additional
                notice or obtain consent before implementing relevant changes.
              </p>
            </PolicySection>

            {/* Contact */}
           
<PolicySection number="15" title="Contact and Grievances">
  <p>
    For privacy questions, personal data requests, or complaints relating
    to this policy or HammerCV's services, please contact:
  </p>

  <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.035] p-5">
    <p className="font-semibold text-white">
      HammerCV — Privacy and Grievance Contact
    </p>

    <p className="mt-2 text-sm text-gray-400">
      Operator: Faisal Siddiqui (Founder and individual operator)
    </p>

    <p className="mt-2 text-sm text-gray-400">
      Designated Contact: Faisal Siddiqui
    </p>

    <p className="mt-2 text-sm text-gray-400">
      Email:{" "}
      <a
        href={`mailto:${supportEmail}?subject=HammerCV%20Privacy%20or%20Grievance%20Enquiry`}
        className="break-all font-medium text-purple-300 hover:text-purple-200"
      >
        {supportEmail}
      </a>
    </p>
  </div>

  <p className="mt-5">
    Privacy enquiries, personal data requests, and customer grievances
    can be submitted using the email address above. We will review
    complaints and respond within the timelines required by applicable law.
  </p>
</PolicySection>

            {/* Back link */}
            <div className="flex flex-col gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
              <Link
                to="/legal"
                className="text-sm font-semibold text-purple-300 transition-colors hover:text-purple-200"
              >
                ← Back to Legal Centre
              </Link>

              <a
                href={`mailto:${supportEmail}?subject=HammerCV%20Privacy%20Enquiry`}
                className="text-sm font-semibold text-gray-400 transition-colors hover:text-white"
              >
                Contact Privacy Support →
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

function PolicySection({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="w-full min-w-0 rounded-2xl border border-white/10 bg-white/[0.035] p-5 shadow-lg shadow-black/10 sm:p-7 lg:p-8">
      <div className="mb-5 flex items-center gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-500/20 bg-purple-500/10 text-xs font-bold text-purple-300">
          {number}
        </span>

        <h2 className="text-xl font-bold text-white sm:text-2xl">
          {title}
        </h2>
      </div>

      <div className="space-y-4 wrap-break-words text-sm leading-7 text-gray-400 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2 [&_strong]:text-gray-200">
        {children}
      </div>
    </section>
  );
}

export default Privacy;
