
import { Link } from "react-router";

const SUPPORT_EMAIL = "tp17196@gmail.com";

export const meta = () => [
  { title: "Help & Contact | HammerCV" },
  {
    name: "description",
    content: "Get help with HammerCV, account access, resume analysis, and Premium payments.",
  },
];

const faqs = [
  {
    question: "How do I contact HammerCV support?",
    answer: `You can email us at ${SUPPORT_EMAIL}. Our support team will help you with your questions and issues.`,
  },
  {
    question: "What should I do if I cannot log in?",
    answer:
      "Make sure you are using the Google account you registered with. If the issue continues, contact our support team.",
  },
  {
    question: "What if my Premium payment is not reflected?",
    answer:
      "Contact support with your registered email address, payment date, and transaction reference. Never share your UPI PIN, OTP, or banking password.",
  },
  {
    question: "How can I get help with resume analysis?",
    answer:
      "If your resume analysis fails or you experience an unexpected error, contact support and describe the issue. Include the approximate time it happened.",
  },
  {
    question: "Can I request a refund?",
    answer:
      "For Premium refund requests, contact support with your account and payment details. Refund requests are handled according to the applicable refund policy and consumer rights.",
  },
];

const Help = () => {
  return (
    <main className="min-h-screen px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">

        {/* Header */}
        <div className="mb-10 text-center">
          <Link
            to="/"
            className="mb-6 inline-block text-sm font-semibold text-(--primary) hover:underline"
          >
            ← Back to HammerCV
          </Link>

          <h1 className="mb-3 text-4xl font-extrabold tracking-tight text-(--foreground) sm:text-5xl">
            Help & Contact
          </h1>

          <p className="mx-auto max-w-2xl text-base text-(--muted)">
            Need assistance? We're here to help you get the most out of
            HammerCV.
          </p>
        </div>

        {/* Contact Card */}
        <section className="mb-10 rounded-3xl border border-(--border) bg-(--surface) p-6 shadow-lg sm:p-9">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-(--primary-soft) text-2xl">
              ✉️
            </div>

            <div>
              <h2 className="text-xl font-bold text-(--foreground)">
                Contact Support
              </h2>
              <p className="text-sm text-(--muted)">
                We're happy to assist you.
              </p>
            </div>
          </div>

          <p className="mb-3 text-sm text-(--muted)">
            For account, resume analysis, Premium, or payment-related
            assistance, email us at:
          </p>

          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("HammerCV Support Request")}`}
            className="mb-6 block break-all text-lg font-bold text-(--primary) hover:underline"
          >
            {SUPPORT_EMAIL}
          </a>

          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("HammerCV Support Request")}`}
            className="primary-button w-full sm:w-fit"
          >
            Email Support →
          </a>
        </section>

        {/* FAQs */}
        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-(--foreground)">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-sm text-(--muted)">
              Quick answers to common questions.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-(--border) bg-(--surface) p-5 shadow-sm"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-(--foreground)">
                  {faq.question}
                  <span className="text-xl text-(--primary) transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>

                <p className="mt-4 border-t border-(--border) pt-4 text-sm leading-7 text-(--muted)">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Footer */}
        <div className="mt-12 rounded-2xl bg-(--primary-soft) p-6 text-center">
          <h2 className="mb-2 text-lg font-bold text-(--foreground)">
            Still need help?
          </h2>

          <p className="mb-4 text-sm text-(--muted)">
            Send us an email and tell us how we can help.
          </p>

          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="font-bold text-(--primary) hover:underline"
          >
            {SUPPORT_EMAIL}
          </a>
        </div>

      </div>
    </main>
  );
};

export default Help;
