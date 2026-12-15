
import type { ReactNode } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/cookies";
import Navbar from "~/components/Navbar";
import Footer from "~/components/Footer";

export const meta: Route.MetaFunction = () => [
  { title: "Cookie Policy | HammerCV" },
  {
    name: "description",
    content:
      "Learn how HammerCV uses cookies, browser storage, authentication technologies, and similar technologies.",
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

export default function Cookies() {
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
              Cookie{" "}
              <span className="bg-linear-to-r from-violet-400 via-fuchsia-400 to-blue-400 bg-clip-text text-transparent">
                Policy
              </span>
            </h1>

            <p className="max-w-5xl text-sm leading-7 text-gray-400 sm:text-base">
              This policy explains how HammerCV may use cookies, browser
              storage, and similar technologies to operate its platform,
              support authentication, remember preferences, and improve
              your experience.
            </p>

            <p className="mt-4 text-xs text-gray-500">
              Effective date: December 15, 2026
            </p>
          </div>

          {/* Important notice */}
          <div className="mb-8 rounded-2xl border border-violet-400/20 bg-linear-to-r from-violet-500/10 via-fuchsia-500/5 to-blue-500/10 p-5 sm:p-6">
            <h2 className="mb-2 text-base font-semibold text-white">
              Your browser, your choices
            </h2>
            <p className="text-sm leading-7 text-gray-300">
              Cookies and similar technologies can help HammerCV function
              correctly. You can manage many cookie settings through your
              browser. However, blocking certain essential technologies may
              affect login, account access, or other platform features.
            </p>
          </div>

          {/* Policy sections */}
          <div className="grid w-full grid-cols-1 gap-5 lg:grid-cols-2">
            <PolicySection number="01" title="What Are Cookies?">
              <p>
                Cookies are small text files that websites may store in
                your browser or on your device when you visit a website.
              </p>
              <p>
                They can help websites remember information, maintain
                sessions, support security, and provide certain website
                functions.
              </p>
              <p>
                Cookies may be temporary and expire when you close your
                browser, or remain on your device for a defined period.
              </p>
            </PolicySection>

            <PolicySection number="02" title="How HammerCV May Use Cookies">
              <p>
                HammerCV may use cookies and similar browser technologies
                where necessary to operate the platform and provide its
                features.
              </p>
              <p>These technologies may support:</p>
              <ul className="list-disc space-y-2 pl-5 marker:text-violet-400">
                <li>Secure account authentication and session management.</li>
                <li>Protection against unauthorised access and misuse.</li>
                <li>Remembering certain user preferences.</li>
                <li>Maintaining platform functionality and reliability.</li>
                <li>Supporting technical troubleshooting and security.</li>
              </ul>
            </PolicySection>

            <PolicySection number="03" title="Essential Cookies and Technologies">
              <p>
                Essential technologies are used to support important
                functions required for the platform to operate.
              </p>
              <p>
                For example, authentication and session-related technologies
                may help keep you signed in while you use your HammerCV
                account.
              </p>
              <p>
                These technologies may also help maintain security and
                protect account-related actions.
              </p>
              <p>
                Disabling essential cookies or related storage may prevent
                some features from working correctly.
              </p>
            </PolicySection>

            <PolicySection number="04" title="Browser Storage and Local Storage">
              <p>
                Websites may use browser storage technologies, including
                local storage and session storage, to retain information
                on your device.
              </p>
              <p>
                Depending on the features implemented, HammerCV may use
                these technologies to support application functionality,
                temporary preferences, or session-related behaviour.
              </p>
              <p>
                Browser storage is different from traditional cookies,
                although both can be used to store information on your
                device.
              </p>
            </PolicySection>

            <PolicySection number="05" title="Authentication and Supabase">
              <p>
                HammerCV uses Supabase for services including account
                authentication and related backend functionality.
              </p>
              <p>
                Authentication may rely on cookies or browser storage
                mechanisms to manage login sessions and maintain account
                access.
              </p>
              <p>
                These technologies help the application recognise an
                authenticated user when accessing protected features.
              </p>
              <p>
                The exact storage mechanism may depend on the application's
                authentication configuration and browser environment.
              </p>
            </PolicySection>

            <PolicySection number="06" title="Preference and Interface Storage">
              <p>
                HammerCV may use browser storage or similar technologies
                to remember certain interface preferences.
              </p>
              <p>
                Examples may include display settings, theme preferences,
                or other choices that make the platform easier to use.
              </p>
              <p>
                If these technologies are cleared or disabled, you may
                need to select your preferences again.
              </p>
            </PolicySection>

            <PolicySection number="07" title="Analytics and Performance Technologies">
              <p>
                Websites may use analytics or performance tools to
                understand technical errors, usage patterns, and website
                performance.
              </p>
              <p>
                If HammerCV introduces such tools, they may collect
                technical information such as browser type, device
                information, pages visited, or interaction data, depending
                on the tool and its configuration.
              </p>
              <p>
                Any applicable analytics technologies will be handled
                according to the relevant privacy requirements and
                disclosures.
              </p>
            </PolicySection>

            <PolicySection number="08" title="Third-Party Services">
              <p>
                HammerCV integrates with third-party providers to support
                certain platform features.
              </p>
              <p>
                These may include services used for authentication,
                hosting, AI processing, payment verification, or other
                technical functionality.
              </p>
              <p>
                Depending on the integration, a third-party service may
                use its own cookies or similar technologies when you
                interact with its services.
              </p>
              <p>
                Third-party technologies are subject to the applicable
                provider's privacy and cookie policies.
              </p>
            </PolicySection>

            <PolicySection number="09" title="Advertising Cookies">
              <p>
                Advertising cookies are technologies that may be used to
                deliver, measure, or personalise advertisements.
              </p>
              <p>
                This policy does not represent that HammerCV currently
                uses advertising cookies or behavioural advertising
                technologies.
              </p>
              <p>
                If advertising technologies are introduced in the future,
                this policy and any required consent mechanisms will be
                updated as appropriate.
              </p>
            </PolicySection>

            <PolicySection number="10" title="How Long Cookies Are Stored">
              <p>
                Cookie and browser-storage duration depends on the
                technology, its purpose, and its configuration.
              </p>
              <p>
                Session cookies generally expire when the relevant browser
                session ends. Persistent cookies may remain until their
                expiry date or until you delete them.
              </p>
              <p>
                HammerCV does not assign a single retention period to all
                cookies or browser-storage technologies.
              </p>
            </PolicySection>

            <PolicySection number="11" title="Managing Cookies Through Your Browser">
              <p>
                Most modern browsers allow you to view, block, restrict,
                or delete cookies through their privacy and security
                settings.
              </p>
              <p>
                Depending on your browser, you may be able to:
              </p>
              <ul className="list-disc space-y-2 pl-5 marker:text-violet-400">
                <li>Block cookies from selected websites.</li>
                <li>Delete existing cookies.</li>
                <li>Block third-party cookies.</li>
                <li>Clear browser storage and website data.</li>
                <li>Configure notifications before certain cookies are stored.</li>
              </ul>
              <p>
                Browser settings and available controls vary by browser
                and device.
              </p>
            </PolicySection>

            <PolicySection number="12" title="What Happens If You Disable Cookies?">
              <p>
                Blocking or deleting cookies and browser storage may
                affect how HammerCV works.
              </p>
              <p>Possible effects include:</p>
              <ul className="list-disc space-y-2 pl-5 marker:text-violet-400">
                <li>Being signed out of your account.</li>
                <li>Needing to authenticate again.</li>
                <li>Saved interface preferences being reset.</li>
                <li>Some features becoming unavailable or behaving unexpectedly.</li>
              </ul>
              <p>
                For the best experience, allow the essential technologies
                required for the platform's core functions.
              </p>
            </PolicySection>

            <PolicySection number="13" title="Personal Information and Privacy">
              <p>
                Some cookies and similar technologies may be associated
                with information relating to your account or device.
              </p>
              <p>
                Information collected through these technologies is
                handled according to our{" "}
                <Link
                  to="/privacy"
                  className="font-medium text-violet-300 hover:text-violet-200"
                >
                  Privacy Policy
                </Link>
                .
              </p>
              <p>
                This Cookie Policy should be read together with our
                Privacy Policy to understand how personal information
                is handled.
              </p>
            </PolicySection>

            <PolicySection number="14" title="Your Choices and Applicable Rights">
              <p>
                You can manage many cookie-related choices through your
                browser settings and any consent controls that HammerCV
                makes available.
              </p>
              <p>
                Where consent is legally required for a particular
                technology, it should be obtained through an appropriate
                consent mechanism before that technology is used.
              </p>
              <p>
                Nothing in this policy is intended to limit rights
                available to you under applicable Indian law.
              </p>
            </PolicySection>

            <PolicySection number="15" title="Changes to This Cookie Policy">
              <p>
                HammerCV may update this policy when its technology,
                integrations, website functionality, or legal requirements
                change.
              </p>
              <p>
                Updated versions will be published on this page with a
                revised effective date where appropriate.
              </p>
              <p>
                We encourage you to review this page periodically.
              </p>
            </PolicySection>

            <PolicySection number="16" title="Contact and Support">
              <p>
                If you have questions about cookies, browser storage,
                or this Cookie Policy, you can contact HammerCV support.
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
              Explore other HammerCV policies to understand your personal
              information, AI-generated content, membership payments, and
              platform usage.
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

              <Link
                to="/ai-disclaimer"
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white"
              >
                AI Disclaimer →
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
