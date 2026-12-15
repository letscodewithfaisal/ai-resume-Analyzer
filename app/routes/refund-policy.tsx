
import type { ReactNode } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/refund-policy";
import Navbar from "~/components/Navbar";
import Footer from "~/components/Footer";

export const meta: Route.MetaFunction = () => [
  { title: "Refund & Cancellation Policy | HammerCV" },
  {
    name: "description",
    content:
      "Read HammerCV's refund, cancellation, membership, and AI credit restoration policy.",
  },
];

type PolicySectionProps = {
  number: string;
  title: string;
  children: ReactNode;
  className?: string;
};

function PolicySection({
  number,
  title,
  children,
  className = "",
}: PolicySectionProps) {
  return (
    <section
      className={`rounded-2xl border border-white/10 bg-[#100d1d]/80 p-5 shadow-lg shadow-black/10 transition-colors hover:border-violet-500/30 sm:p-7 ${className}`}
    >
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

export default function RefundPolicy() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#090713] text-white">
      <Navbar />

      <main className="relative w-full">
        {/* Background effects */}
        <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-violet-700/10 blur-[130px]" />
        <div className="pointer-events-none absolute -right-40 top-162.5 h-96 w-96 rounded-full bg-blue-600/10 blur-[130px]" />

        <div className="relative w-full px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:px-10 xl:px-14 2xl:px-20">
          {/* Header */}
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
              Refund &{" "}
              <span className="bg-linear-to-r from-violet-400 via-fuchsia-400 to-blue-400 bg-clip-text text-transparent">
                Cancellation Policy
              </span>
            </h1>

            <p className="max-w-4xl text-sm leading-7 text-gray-400 sm:text-base">
              This policy explains how payments, membership cancellations,
              unused AI credits, payment issues, and credit restoration work
              on HammerCV.
            </p>

            <p className="mt-4 text-xs text-gray-500">
              Effective date: December 15, 2026
            </p>
          </div>

          {/* Important notice */}
          <div className="mb-8 rounded-2xl border border-violet-400/20 bg-linear-to-r from-violet-500/10 via-fuchsia-500/5 to-blue-500/10 p-5 sm:p-6">
            <h2 className="mb-2 text-base font-semibold text-white">
              Please read before purchasing
            </h2>
            <p className="text-sm leading-7 text-gray-300">
              HammerCV memberships provide access to paid features and AI
              credits for a limited validity period. Please review the plan
              details and validity before making a payment. Nothing in this
              policy removes any refund, cancellation, or consumer protection
              rights that apply to you under Indian law.
            </p>
          </div>

          {/* Policy sections */}
          <div className="grid w-full grid-cols-1 gap-5 lg:grid-cols-2">
            <PolicySection number="01" title="General Refund Policy">
              <p>
                Payments made for HammerCV Premium or Pro memberships are
                generally non-refundable once the membership has been
                successfully activated and the paid service has been made
                available.
              </p>
              <p>
                We do not ordinarily provide monetary refunds for a change of
                mind, a change in personal requirements, failure to use
                purchased credits, or a decision not to continue using the
                platform.
              </p>
              <p>
                This general policy is subject to applicable Indian law.
                Statutory refund rights and remedies cannot be excluded by
                this policy.
              </p>
            </PolicySection>

            <PolicySection number="02" title="Available Membership Plans">
              <p>HammerCV currently offers the following paid plans:</p>

              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full min-w-70 text-left text-sm">
                  <thead className="bg-white/5 text-gray-300">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Plan</th>
                      <th className="px-4 py-3 font-semibold">Price</th>
                      <th className="px-4 py-3 font-semibold">Credits</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-gray-400">
                    <tr>
                      <td className="px-4 py-3 text-white">Premium</td>
                      <td className="px-4 py-3">₹49</td>
                      <td className="px-4 py-3">23</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-white">Pro</td>
                      <td className="px-4 py-3">₹99</td>
                      <td className="px-4 py-3">50 additional</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p>
                Both plans have a validity period of 30 days. Pro membership
                includes Premium access and provides 50 additional AI credits.
              </p>
              <p>
                The applicable plan details and price displayed during
                checkout or payment submission should be reviewed before
                completing a purchase.
              </p>
            </PolicySection>

            <PolicySection number="03" title="Membership Activation and Payment Verification">
              <p>
                HammerCV may require payment details or a transaction
                reference to verify a membership payment before activating
                the purchased plan.
              </p>
              <p>
                A submitted payment reference or payment screenshot does not
                automatically mean that a membership has been activated.
                Activation takes place after the payment has been verified
                through the applicable process.
              </p>
              <p>
                If your payment has been completed but your membership is
                still pending, please contact support with your transaction
                reference and relevant payment details.
              </p>
            </PolicySection>

            <PolicySection number="04" title="Unused AI Credits">
              <p>
                Paid AI credits are provided for use during the membership's
                30-day validity period.
              </p>
              <p>
                Any remaining paid credits generally expire when the
                membership validity period ends. Unused credits are not
                ordinarily converted into cash or carried forward beyond the
                applicable membership period.
              </p>
              <p>
                Expired credits cannot ordinarily be restored or transferred
                to another account. This does not affect any remedy required
                under applicable law.
              </p>
            </PolicySection>

            <PolicySection number="05" title="Premium to Pro Upgrade">
              <p>
                When an eligible Premium member upgrades to Pro, the unused
                Premium credit balance is carried forward and 50 additional
                Pro credits are added after the upgrade is approved.
              </p>
              <div className="rounded-xl border border-violet-400/20 bg-violet-500/5 p-4">
                <p className="mb-2 font-semibold text-violet-300">
                  Example
                </p>
                <p className="text-gray-300">
                  If you have 10 unused Premium credits when your Pro upgrade
                  is approved:
                </p>
                <p className="mt-2 text-lg font-bold text-white">
                  10 + 50 = 60 credits
                </p>
              </div>
              <p>
                The Pro membership has its own 30-day validity period,
                beginning according to the applicable activation process.
                The carried-forward credits are subject to that membership's
                validity.
              </p>
            </PolicySection>

            <PolicySection number="06" title="Failed AI Operations and Credit Restoration">
              <p>
                If an AI operation fails after credits have been deducted,
                you may contact HammerCV support to request a review.
              </p>
              <p>
                Where our verification confirms that a credit deduction
                occurred for an operation that was not successfully
                completed, the eligible credits may be restored to your
                account.
              </p>
              <p>
                Credit restoration is different from a monetary refund.
                Restoring eligible credits does not mean that the original
                membership payment is refunded.
              </p>
              <p>
                Please provide the relevant operation details so that the
                issue can be investigated.
              </p>
            </PolicySection>

            <PolicySection number="07" title="Duplicate, Incorrect, or Unsuccessful Payments">
              <p>
                If you believe that you have been charged more than once,
                paid an incorrect amount, or completed a payment without
                receiving the applicable membership, contact us for a
                verification review.
              </p>
              <p>
                We may request transaction references, payment confirmation,
                or other reasonable information needed to investigate the
                issue.
              </p>
              <p>
                Verified duplicate or erroneous payments will be handled
                according to the circumstances and applicable legal
                requirements. Any refund due under applicable law will not
                be denied merely because of the general refund policy.
              </p>
            </PolicySection>

            <PolicySection number="08" title="Membership Cancellation">
              <p>
                You may stop using HammerCV or request account deletion
                through the applicable account options.
              </p>
              <p>
                Cancelling or deleting an account does not automatically
                create an entitlement to a monetary refund for an already
                activated membership or unused credits.
              </p>
              <p>
                If you have a payment issue or believe a cancellation or
                refund is required under applicable law, please contact
                support.
              </p>
            </PolicySection>

            <PolicySection number="09" title="How to Request Support">
              <p>
                For payment verification, duplicate charges, missing
                memberships, failed AI operations, or other refund-related
                concerns, contact us using the support email below.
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

              <p>
                Include your registered email address, payment transaction
                reference where relevant, and a clear explanation of the
                issue. Do not send passwords, OTPs, or complete payment
                credentials.
              </p>
            </PolicySection>

            <PolicySection number="10" title="Processing and Resolution">
              <p>
                We will review requests based on the available payment
                records, membership status, transaction information, and
                relevant service activity.
              </p>
              <p>
                Additional information may be requested where necessary.
                Resolution will depend on the nature of the issue and any
                applicable legal obligations.
              </p>
              <p>
                This policy does not promise a fixed processing time or
                override any response or resolution deadline imposed by
                applicable law.
              </p>
            </PolicySection>

            <PolicySection number="11" title="Chargebacks and Payment Disputes">
              <p>
                If you notice an unfamiliar or incorrect charge, please
                contact us promptly so that we can investigate.
              </p>
              <p>
                You may also contact your bank or payment provider to raise
                a dispute where appropriate. Any such dispute will be
                handled in accordance with the relevant payment provider's
                process and applicable law.
              </p>
              <p>
                HammerCV does not restrict your right to raise a legitimate
                payment dispute.
              </p>
            </PolicySection>

            <PolicySection number="12" title="Changes to This Policy">
              <p>
                HammerCV may update this policy when its services, payment
                processes, membership plans, or legal requirements change.
              </p>
              <p>
                The updated version will be published on this page with a
                revised effective date where appropriate.
              </p>
              <p>
                Changes will not remove rights that have already accrued
                under applicable law.
              </p>
            </PolicySection>

            <PolicySection number="13" title="Applicable Law and Consumer Rights">
              <p>
                This policy is intended for HammerCV's initial India-only
                launch and is governed by applicable laws of India.
              </p>
              <p>
                Nothing in this policy limits any rights or remedies
                available to consumers under applicable Indian consumer
                protection laws or other mandatory legal provisions.
              </p>
              <p>
                If any part of this policy conflicts with a mandatory legal
                requirement, the applicable legal requirement will prevail.
              </p>
            </PolicySection>

            <PolicySection number="14" title="Contact Information">
              <p>
                If you have questions about this Refund & Cancellation
                Policy, membership payments, or credit restoration, please
                contact:
              </p>
              <div className="rounded-xl border border-white/10 bg-white/3 p-4">
                <p className="font-semibold text-white">HammerCV Support</p>
                <p className="mt-1 text-gray-400">
                  Email:{" "}
                  <a
                    href="mailto:tp17196@gmail.com"
                    className="text-violet-300 hover:text-violet-200"
                  >
                    tp17196@gmail.com
                  </a>
                </p>
              </div>
            </PolicySection>
          </div>

          {/* Related policies */}
          <div className="mt-10 rounded-2xl border border-white/10 bg-[#100d1d]/80 p-5 sm:p-7">
            <h2 className="mb-3 text-lg font-semibold text-white">
              Related Legal Documents
            </h2>
            <p className="mb-5 text-sm leading-7 text-gray-400">
              Review the other HammerCV policies for information about your
              account, personal data, AI-generated content, and platform
              usage.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/terms"
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white"
              >
                Terms & Conditions →
              </Link>

              <Link
                to="/privacy"
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white"
              >
                Privacy Policy →
              </Link>

              <Link
                to="/ai-disclaimer"
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white"
              >
                AI Disclaimer →
              </Link>

              <Link
                to="/legal"
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white"
              >
                Legal Centre →
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
