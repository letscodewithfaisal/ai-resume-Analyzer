
import { Link } from "react-router";
import Navbar from "~/components/Navbar";
import Footer from "~/components/Footer";


export const meta = () => [
  {
    title: "Terms and Conditions | Memberships, Payments & Usage | HammerCV",
  },
  {
    name: "description",
    content:
      "Read HammerCV's Terms and Conditions covering account responsibilities, AI-powered resume services, Premium and Pro memberships, credits, payments, refunds, cancellations and user rights.",
  },
  { property: "og:type", content: "website" },
  { property: "og:site_name", content: "HammerCV" },
  {
    property: "og:title",
    content: "Terms and Conditions | HammerCV",
  },
  {
    property: "og:description",
    content:
      "Understand HammerCV's membership plans, AI services, credit usage, payment conditions, refund rules and account responsibilities.",
  },
  {
    property: "og:url",
    content: "https://hammercv.vercel.app/terms",
  },
  { name: "twitter:card", content: "summary" },
  {
    name: "twitter:title",
    content: "Terms and Conditions | HammerCV",
  },
  {
    name: "twitter:description",
    content:
      "Review the terms governing HammerCV accounts, memberships, payments, AI tools and services.",
  },
];


const Terms = () => {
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
        <section className="relative w-full px-4 pb-12 pt-8 sm:px-6 sm:pt-10 lg:px-10 xl:px-14">
          <div className="w-full">
            <Link
  to="/legal"
  className="mb-6 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/4 px-4 py-2.5 text-sm font-medium text-gray-300 transition-all duration-200 hover:border-purple-500/40 hover:bg-purple-500/10 hover:text-purple-300"
>
  <span>←</span>
  Back to Legal Centre
</Link>

            <div className="mt-9 inline-flex items-center gap-2 rounded-full border border-purple-500/25 bg-purple-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-purple-300">
              <span>📄</span>
              Platform Terms
            </div>

            <h1 className="mt-6 text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
              Terms &{" "}
              <span className="bg-linear-to-r from-purple-400 via-fuchsia-400 to-blue-400 bg-clip-text text-transparent">
                Conditions
              </span>
            </h1>

            <p className="mt-6 w-full text-sm leading-7 text-gray-400 sm:text-base sm:leading-8">
              Please read these Terms & Conditions carefully before using
              HammerCV. They explain your rights, responsibilities, membership
              rules, payments, and the conditions under which our services
              are provided.
            </p>

            <p className="mt-5 text-xs text-gray-500">
              Last updated: {lastUpdated}
            </p>
          </div>
        </section>

        {/* Terms content */}
        <section className="relative w-full px-4 pb-16 sm:px-6 sm:pb-20 lg:px-10 xl:px-14">
          <div className="w-full space-y-7">

            {/* 01 - About HammerCV */}
            <PolicySection number="01" title="About HammerCV">
              <p>
                HammerCV is an AI-powered resume analysis and career workspace
                operated by Faisal Siddiqui as an individual operator.
              </p>
              <p>
                The platform provides tools that may include resume analysis,
                resume creation, resume improvement, cover-letter generation,
                and career-related resources.
              </p>
              <p>
                These Terms & Conditions govern your access to and use of
                HammerCV, including its website, features, subscriptions,
                credits, and related services.
              </p>
              <p>
                HammerCV is initially intended for users in India. Any
                expansion into other countries may involve additional terms
                and payment arrangements.
              </p>
            </PolicySection>

            {/* 02 - Acceptance */}
            <PolicySection number="02" title="Acceptance of These Terms">
              <p>
                By accessing or using HammerCV, you agree to comply with these
                Terms & Conditions and our applicable policies.
              </p>
              <p>
                If you do not agree with these terms, you should stop using
                the platform.
              </p>
              <p>
                If you create an account, purchase a membership, or use a
                paid feature, you are responsible for reviewing the applicable
                plan details and conditions before proceeding.
              </p>
              <p>
                Where applicable law requires separate consent or additional
                disclosures, these Terms do not replace those requirements.
              </p>
            </PolicySection>

            {/* 03 - Accounts */}
            <PolicySection number="03" title="Eligibility and User Accounts">
              <p>
                You must provide accurate information when creating and
                maintaining your account.
              </p>
              <ul>
                <li>
                  You are responsible for maintaining the confidentiality of
                  your login credentials.
                </li>
                <li>
                  You must not share your account in a way that violates these
                  terms or compromises security.
                </li>
                <li>
                  You must promptly notify us if you suspect unauthorized
                  access to your account.
                </li>
                <li>
                  You must not impersonate another person or provide
                  misleading account information.
                </li>
                <li>
                  You are responsible for activity performed through your
                  account, subject to applicable law.
                </li>
              </ul>
              <p>
                We may take reasonable action to protect accounts and the
                platform when we identify suspicious or unauthorized activity.
              </p>
            </PolicySection>

            {/* 04 - Services */}
            <PolicySection number="04" title="Our Services">
              <p>Depending on availability, HammerCV may provide:</p>
              <ul>
                <li>Resume upload and analysis.</li>
                <li>AI-powered resume improvement.</li>
                <li>Section-wise resume improvement.</li>
                <li>Resume creation tools and templates.</li>
                <li>AI-generated cover letters.</li>
                <li>Job-search resources and career-related features.</li>
              </ul>
              <p>
                Features may be updated, improved, temporarily unavailable,
                or discontinued as the platform develops. We will handle
                material changes in accordance with applicable law.
              </p>
              <p>
                Some features may require an account, available credits, or
                an active paid membership.
              </p>
            </PolicySection>

            {/* 05 - Membership and pricing */}
            <PolicySection number="05" title="Membership Plans and Pricing">
              <p>
                HammerCV may offer free and paid membership options. The
                following describes the current paid plans:
              </p>

              <div className="mt-5 grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-purple-500/25 bg-purple-500/[0.07] p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-purple-300">
                    Premium Membership
                  </p>
                  <p className="mt-3 text-3xl font-black text-white">
                    ₹49
                  </p>
                  <p className="mt-2 text-sm text-gray-400">
                    23 AI credits
                  </p>
                  <p className="mt-1 text-sm text-gray-400">
                    Valid for 30 days
                  </p>
                </div>

                <div className="rounded-xl border border-blue-500/25 bg-blue-500/[0.07] p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-300">
                    Pro Membership
                  </p>
                  <p className="mt-3 text-3xl font-black text-white">
                    ₹99
                  </p>
                  <p className="mt-2 text-sm text-gray-400">
                    50 additional AI credits
                  </p>
                  <p className="mt-1 text-sm text-gray-400">
                    Valid for 30 days
                  </p>
                  <p className="mt-3 text-xs text-blue-300">
                    Includes Premium access
                  </p>
                </div>
              </div>

              <p className="mt-5">
                Prices are stated in Indian Rupees (INR). Applicable taxes,
                if any, will be handled as required by law and disclosed
                where applicable.
              </p>
              <p>
                The features, credit quantities, and prices shown on the
                membership page at the time of purchase will apply to that
                transaction.
              </p>
              <p>
                Pro membership includes Premium access and provides 50
                additional Pro credits. It is not intended to remove or
                reset an existing unused credit balance when a user upgrades.
              </p>
            </PolicySection>

            {/* 06 - Credits */}
            <PolicySection number="06" title="AI Credits and Usage">
              <p>
                Certain HammerCV features use credits. Credits are used when
                you request eligible AI-powered operations.
              </p>
              <p>Examples of current credit usage include:</p>
              <ul>
                <li>Section-wise resume improvement: 1 credit per operation.</li>
                <li>Full resume improvement: 2 credits per operation.</li>
                <li>Cover-letter generation: 1 credit per operation.</li>
              </ul>
              <p>
                Credit costs for other features, if introduced, will be
                displayed before or when you use those features.
              </p>
              <p>
                Credits are associated with your account and are subject to
                the membership period and applicable plan conditions. They
                are not cash, are not redeemable for money, and cannot be
                transferred between accounts unless we expressly provide
                otherwise.
              </p>
              <p>
                Your available balance should be checked before starting
                a credit-consuming operation.
              </p>
            </PolicySection>

            {/* 07 - Expiry */}
            <PolicySection number="07" title="Membership Expiry and Credit Expiry">
              <p>
                Premium and Pro memberships have a validity period of
                30 days from activation, subject to the applicable plan
                details.
              </p>
              <p>
                When the applicable membership period expires, the remaining
                unused credit balance associated with that membership becomes
                zero and cannot ordinarily be carried forward or redeemed
                for cash.
              </p>
              <p>
                If you purchase a new eligible membership or upgrade before
                expiry, the applicable upgrade rules described below will
                apply.
              </p>
              <p>
                Expiry of a membership does not remove any rights you may
                have under applicable consumer protection or other laws.
              </p>
            </PolicySection>

            {/* 08 - Upgrade */}
            <PolicySection number="08" title="Premium-to-Pro Upgrade">
              <p>
                When a user upgrades from Premium to Pro while the Premium
                membership is active, unused Premium credits are carried over
                and 50 additional Pro credits are added.
              </p>

              <div className="mt-5 rounded-xl border border-purple-500/20 bg-purple-500/[0.07] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-purple-300">
                  Example
                </p>
                <p className="mt-3 text-sm text-gray-300">
                  If you have 10 unused Premium credits when your Pro upgrade
                  is approved:
                </p>
                <p className="mt-3 text-2xl font-black text-white">
                  10 + 50 = 60 credits
                </p>
                <p className="mt-2 text-xs text-gray-400">
                  Your unused Premium credits are carried over, and 50 Pro
                  credits are added.
                </p>
              </div>

              <p className="mt-5">
                The Pro membership validity period is 30 days from its
                activation. The upgrade does not reset the existing credit
                balance to zero.
              </p>
            </PolicySection>

            {/* 09 - Payments */}
            <PolicySection number="09" title="Payments and Payment Confirmation">
              <p>
                Paid memberships must be purchased through the payment
                methods made available on HammerCV.
              </p>
              <p>
                Where a payment submission requires manual verification,
                membership activation and credit allocation may remain
                pending until the payment has been checked and approved.
              </p>
              <p>
                You must provide accurate payment references and other
                information requested for verification. Submitting a payment
                reference alone does not guarantee activation.
              </p>
              <p>
                We may reject or investigate a payment submission where
                information is incomplete, inconsistent, duplicated, or
                appears suspicious.
              </p>
              <p>
                Keep your payment confirmation or transaction reference
                until the membership has been activated.
              </p>
            </PolicySection>

            {/* 10 - Refunds */}
            <PolicySection number="10" title="Refunds and Credit Restoration">
              <p>
                Our general policy is not to provide voluntary monetary
                refunds for completed membership purchases solely because
                a user changes their mind, decides not to use the service,
                or has unused credits.
              </p>
              <p>
                This policy does not exclude or restrict any refund,
                cancellation, remedy, or consumer right that is mandatory
                under applicable Indian law.
              </p>
              <p>
                If credits have been deducted for an AI operation that fails
                or does not complete successfully, we may investigate the
                issue and restore the deducted credits to your account where
                the deduction is confirmed to be associated with a failed
                operation.
              </p>
              <p>
                Credit restoration is different from a monetary refund. It
                restores the relevant credit balance and does not
                automatically reverse the original payment.
              </p>
              <p>
                For more details, please read our{" "}
                <Link
                  to="/refund-policy"
                  className="font-semibold text-purple-300 transition-colors hover:text-purple-200"
                >
                  Refund & Cancellation Policy
                </Link>.
              </p>
            </PolicySection>

            {/* 11 - Cancellation */}
            <PolicySection number="11" title="Cancellation and Account Deletion">
              <p>
                You may stop using HammerCV at any time. You may also request
                permanent deletion of your account through the account
                deletion functionality provided on the platform, where
                available.
              </p>
              <p>
                Account deletion is different from a monetary refund or
                cancellation of a completed payment.
              </p>
              <p>
                Following a completed account deletion, personal profile
                information, uploaded resumes, saved resume content,
                improvements, and cover letters are intended to be deleted.
              </p>
              <p>
                Certain credit balance, membership, payment, transaction,
                accounting, security, and administrative records may be
                retained for legitimate purposes such as financial records,
                fraud prevention, dispute resolution, and legal compliance.
                Such retained records will not remain accessible through
                the deleted user's account.
              </p>
              <p>
                For further details, see our{" "}
                <Link
                  to="/privacy"
                  className="font-semibold text-purple-300 transition-colors hover:text-purple-200"
                >
                  Privacy Policy
                </Link>.
              </p>
            </PolicySection>

            {/* 12 - AI content */}
            <PolicySection number="12" title="AI-Generated Content and Accuracy">
              <p>
                HammerCV uses AI services to assist with resume analysis,
                resume improvement, and content generation.
              </p>
              <p>
                AI-generated content may contain errors, omissions,
                inaccuracies, or suggestions that are unsuitable for your
                particular circumstances.
              </p>
              <p>
                You are responsible for reviewing and verifying all generated
                content before using, publishing, submitting, or sharing it.
              </p>
              <ul>
                <li>Check all names, dates, job titles, and qualifications.</li>
                <li>Verify employment history and educational details.</li>
                <li>Ensure that generated content accurately reflects your actual experience.</li>
                <li>Do not include skills or achievements you do not possess.</li>
                <li>Review the final resume or cover letter before submitting it to an employer.</li>
              </ul>
              <p>
                HammerCV does not guarantee that AI-generated resumes will
                pass an Applicant Tracking System (ATS), secure interviews,
                or result in employment.
              </p>
              <p>
                For more information, see our{" "}
                <Link
                  to="/ai-disclaimer"
                  className="font-semibold text-purple-300 transition-colors hover:text-purple-200"
                >
                  AI & Resume Disclaimer
                </Link>.
              </p>
            </PolicySection>

            {/* 13 - User content */}
            <PolicySection number="13" title="User Content and Responsibilities">
              <p>
                You retain responsibility for the documents, text, and
                information you upload or submit to HammerCV.
              </p>
              <p>You agree not to:</p>
              <ul>
                <li>Upload content that you do not have the right to use.</li>
                <li>Submit fraudulent, misleading, or deliberately false information.</li>
                <li>Use HammerCV to violate another person's privacy or rights.</li>
                <li>Attempt to gain unauthorized access to accounts, systems, or data.</li>
                <li>Interfere with platform security, availability, or operation.</li>
                <li>Use automated methods to abuse or disrupt the service.</li>
                <li>Use the platform for unlawful purposes.</li>
              </ul>
              <p>
                You should only upload documents and information that you
                are authorized to provide.
              </p>
            </PolicySection>

            {/* 14 - Intellectual property */}
            <PolicySection number="14" title="Intellectual Property">
              <p>
                The HammerCV name, branding, website design, software,
                platform features, and original materials are owned by or
                licensed to the platform operator, except where otherwise
                stated.
              </p>
              <p>
                You may not copy, reproduce, distribute, reverse engineer,
                or commercially exploit protected parts of the platform
                without appropriate permission, except where permitted by law.
              </p>
              <p>
                You retain your rights in the original content and documents
                you provide. Subject to applicable law and our Privacy Policy,
                you authorize us to process that content as reasonably
                necessary to provide the services you request.
              </p>
              <p>
                You are responsible for ensuring that your use of generated
                content does not infringe another person's rights.
              </p>
            </PolicySection>

            {/* 15 - Third-party services */}
            <PolicySection number="15" title="Third-Party Services">
              <p>
                HammerCV may rely on external services and infrastructure,
                including AI providers, hosting providers, authentication
                services, storage providers, and payment providers.
              </p>
              <p>
                These services may be subject to their own terms, privacy
                policies, availability, and operational limitations.
              </p>
              <p>
                HammerCV is not responsible for independent third-party
                services to the extent permitted by applicable law. This
                does not exclude responsibility that cannot legally be
                excluded.
              </p>
            </PolicySection>

            {/* 16 - Availability */}
            <PolicySection number="16" title="Availability and Changes to Services">
              <p>
                We aim to keep HammerCV available and functioning reliably.
                However, uninterrupted or error-free availability cannot
                be guaranteed.
              </p>
              <p>
                Services may occasionally be unavailable due to maintenance,
                technical issues, infrastructure problems, security measures,
                or third-party service interruptions.
              </p>
              <p>
                We may modify or discontinue features as the platform
                develops, while handling existing users and payments in
                accordance with applicable law.
              </p>
            </PolicySection>

            {/* 17 - Suspension */}
            <PolicySection number="17" title="Suspension and Termination">
              <p>
                We may restrict, suspend, or terminate access where reasonably
                necessary to address suspected fraud, unauthorized activity,
                security threats, unlawful use, or serious violations of
                these terms.
              </p>
              <p>
                Where appropriate and legally permitted, we may provide
                notice and an opportunity to resolve the issue.
              </p>
              <p>
                Any action affecting paid services, credits, or membership
                rights will be handled subject to applicable law and the
                relevant circumstances.
              </p>
            </PolicySection>

            {/* 18 - Liability */}
            <PolicySection number="18" title="Limitation of Liability">
              <p>
                HammerCV is provided as a career-support platform. We do not
                guarantee employment, interviews, salary outcomes, ATS
                acceptance, or any particular career result.
              </p>
              <p>
                To the extent permitted by applicable law, we are not
                responsible for indirect or consequential losses arising
                from the use of the platform, reliance on AI-generated
                suggestions, or temporary service interruptions.
              </p>
              <p>
                Nothing in these Terms excludes or limits liability, rights,
                or remedies that cannot lawfully be excluded or limited
                under applicable Indian law.
              </p>
            </PolicySection>

            {/* 19 - Privacy */}
            <PolicySection number="19" title="Privacy and Data Protection">
              <p>
                Your use of HammerCV is also governed by our{" "}
                <Link
                  to="/privacy"
                  className="font-semibold text-purple-300 transition-colors hover:text-purple-200"
                >
                  Privacy Policy
                </Link>
                , which explains how personal information and uploaded
                documents are handled.
              </p>
              <p>
                By using features that require personal information or
                uploaded documents, you acknowledge that the relevant
                information may be processed as described in that policy
                and subject to applicable law.
              </p>
            </PolicySection>

            {/* 20 - Changes */}
            <PolicySection number="20" title="Changes to These Terms">
              <p>
                We may revise these Terms & Conditions when our services,
                membership plans, technology, or legal requirements change.
              </p>
              <p>
                The latest version will be published on this page with
                an updated date. Where required, we will provide notice
                or seek acceptance before material changes apply to you.
              </p>
              <p>
                Continued use of HammerCV after an updated version takes
                effect will be subject to applicable law and any required
                acceptance process.
              </p>
            </PolicySection>

            {/* 21 - Governing law */}
            <PolicySection number="21" title="Governing Law and Disputes">
              <p>
                These Terms are intended to be governed by the laws of India,
                subject to applicable consumer protection laws and other
                mandatory legal rights.
              </p>
              <p>
                Any dispute will be addressed through the appropriate
                process and forum available under applicable Indian law.
              </p>
              <p>
                Nothing in this section removes a consumer's right to approach
                a competent consumer authority, commission, or other forum
                where the law permits.
              </p>
            </PolicySection>

          
           
{/* 22 - Contact */}
<PolicySection number="22" title="Contact and Grievances">
  <p>
    If you have questions, concerns, or complaints about these
    Terms & Conditions or HammerCV's services, please contact:
  </p>

  <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.035] p-5">
    <p className="font-semibold text-white">
      HammerCV — Terms, Privacy and Grievance Contact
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
        href={`mailto:${supportEmail}?subject=HammerCV%20Terms%20or%20Grievance%20Enquiry`}
        className="break-all font-medium text-purple-300 hover:text-purple-200"
      >
        {supportEmail}
      </a>
    </p>
  </div>

  <p className="mt-5">
    You may submit questions, privacy-related requests, or customer
    complaints using the email address above. We will review and
    respond within the timelines required by applicable law.
  </p>
</PolicySection>


            {/* Footer navigation */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8">
              <Link
                to="/legal"
                className="text-sm font-semibold text-purple-300 transition-colors hover:text-purple-200"
              >
                ← Back to Legal Centre
              </Link>

              <a
                href={`mailto:${supportEmail}?subject=HammerCV%20Terms%20Enquiry`}
                className="text-sm font-semibold text-gray-400 transition-colors hover:text-white"
              >
                Contact Support →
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

export default Terms;
