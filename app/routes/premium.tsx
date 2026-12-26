
import { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  data,
  Form,
  Link,
  redirect,
  useActionData,
  useLoaderData,
  useNavigation,
} from "react-router";
import type { Route } from "./+types/premium";
import { createSupabaseServerClient } from "~/lib/supabase.server";


export const meta = () => [
  {
    title: "HammerCV Premium & Pro Membership",
  },
  {
    name: "description",
    content:
      "Explore HammerCV Premium and Pro membership benefits, including AI resume improvement, professional cover letter generation and additional AI credits.",
  },
  {
    name: "robots",
    content: "noindex, nofollow",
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
    content: "HammerCV Premium & Pro Membership",
  },
  {
    property: "og:description",
    content:
      "Discover HammerCV membership benefits, AI resume tools and professional cover letter generation.",
  },
  {
    property: "og:url",
    content: "https://hammercv.vercel.app/premium",
  },
  {
    name: "twitter:card",
    content: "summary",
  },
  {
    name: "twitter:title",
    content: "HammerCV Premium & Pro Membership",
  },
  {
    name: "twitter:description",
    content:
      "Explore Premium and Pro membership benefits with HammerCV.",
  },
];


type PlanType = "premium" | "pro";

type PaymentRequest = {
  id: string;
  status: string;
  amount_paid: number;
  premium_credits: number;
  validity_days: number;
  plan_type: PlanType;
  created_at: string;
  transaction_reference: string;
};

type UserCredits = {
  premium_credits_remaining: number;
  premium_activated_at: string | null;
  premium_expires_at: string | null;
  premium_status: string | null;
  membership_tier: "free" | "premium" | "pro";
};

const PLANS = {
  premium: {
    name: "Premium",
    price: 49,
    credits: 23,
    validity: 30,
    description:
      "Improve your resume and write personalized AI cover letters.",
  },
  pro: {
    name: "Pro",
    price: 99,
    credits: 50,
    validity: 30,
    description:
      "Get all Premium tools plus 50 additional credits.",
  },
} as const;

const PREMIUM_FEATURES = [
  "23 Premium credits",
  "AI resume improvement",
  "Full Resume improvement",
  "Selected Sections improvement",
  "AI-powered resume analysis",
  "Resume improvement suggestions",
  "AI cover letter generation · 1 credit per letter",
  "Professional, confident or enthusiastic tone",
  "30-day membership validity",
];

const PRO_FEATURES = [
  "50 additional Premium credits",
  "Everything included in Premium",
  "AI cover letter generation · 1 credit per letter",
  "Personalized cover letters",
  "Multiple professional writing tones",
  "Download cover letters",
  "Premium AI resume improvement",
  "30-day Pro membership validity",
];
export async function loader({ request }: Route.LoaderArgs) {
  const { supabase, headers } = createSupabaseServerClient(request);

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw redirect("/auth?next=/premium", { headers });
  }

  const url = new URL(request.url);
  const requestedPlan = url.searchParams.get("plan");
  const cancelled = url.searchParams.get("cancelled") === "1";

  const selectedPlan: PlanType =
    requestedPlan === "pro" ? "pro" : "premium";

  const [
    { data: payment, error: paymentError },
    { data: credits, error: creditsError },
  ] = await Promise.all([
    supabase
      .from("premium_payment_requests")
      .select(
        "id, status, amount_paid, premium_credits, validity_days, plan_type, created_at, transaction_reference"
      )
      .eq("user_id", user.id)
      .eq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),

    supabase
      .from("user_credits")
      .select(
        "premium_credits_remaining, premium_activated_at, premium_expires_at, premium_status, membership_tier"
      )
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  if (paymentError) {
    console.error("Payment status fetch failed:", paymentError.message);

    throw new Response("Unable to load payment status.", {
      status: 500,
      headers,
    });
  }

  if (creditsError) {
    console.error("Membership fetch failed:", creditsError.message);

    throw new Response("Unable to load membership details.", {
      status: 500,
      headers,
    });
  }

  const userCredits = (credits as UserCredits | null) ?? null;
  const now = Date.now();

  const membershipActive =
    userCredits?.premium_status === "active" &&
    !!userCredits.premium_expires_at &&
    new Date(userCredits.premium_expires_at).getTime() > now;

  return data(
    {
      payment: (payment as PaymentRequest | null) ?? null,
      userCredits,
      membershipActive,
      membershipTier: userCredits?.membership_tier ?? "free",
      selectedPlan,
      cancelled,
    },
    { headers }
  );
}

export async function action({ request }: Route.ActionArgs) {
  const { supabase, headers } = createSupabaseServerClient(request);

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw redirect("/auth?next=/premium", { headers });
  }

  const formData = await request.formData();
  const intent = formData.get("intent");

  // ==========================================
  // CANCEL PREMIUM OR PRO MEMBERSHIP
  // ==========================================

  if (intent === "cancel_membership") {
    const { error } = await supabase.rpc("cancel_membership");

    if (error) {
      console.error(
        "Membership cancellation failed:",
        error.message
      );

      const errorMessage = error.message.toLowerCase();

      let message =
        "Unable to cancel your membership. Please try again.";

      if (
        errorMessage.includes("active premium or pro") ||
        errorMessage.includes("membership record not found")
      ) {
        message =
          "You do not have an active Premium or Pro membership to cancel.";
      } else if (errorMessage.includes("logged in")) {
        message =
          "Your session has expired. Please log in again.";
      }

      return data(
        { error: message },
        { status: 400, headers }
      );
    }

    // Successfully cancelled.
    // Reload the membership dashboard.

    return redirect("/premium?cancelled=1", { headers });
  }

  // ==========================================
  // EXISTING PAYMENT SUBMISSION
  // ==========================================

  const transactionReference = formData.get("transactionReference");
  const planType = formData.get("planType");

  if (planType !== "premium" && planType !== "pro") {
    return data(
      { error: "Please select a valid membership plan." },
      { status: 400, headers }
    );
  }

  if (
    typeof transactionReference !== "string" ||
    !transactionReference.trim() ||
    transactionReference.trim().length > 200
  ) {
    return data(
      { error: "Enter a valid UPI transaction reference." },
      { status: 400, headers }
    );
  }

  const { error } = await supabase.rpc("submit_premium_payment", {
    p_transaction_reference: transactionReference.trim(),
    p_plan_type: planType,
  });

  if (error) {
    console.error("Payment submission failed:", error.message);

    const errorMessage = error.message.toLowerCase();

    let message =
      "Unable to submit your payment request. Please check the reference and try again.";

    if (errorMessage.includes("already submitted")) {
      message = "This transaction reference has already been submitted.";
    } else if (errorMessage.includes("pending")) {
      message =
        "You already have a pending payment request. Please wait for admin verification.";
    } else if (errorMessage.includes("invalid plan")) {
      message = "The selected membership plan is invalid.";
    }

    return data({ error: message }, { status: 400, headers });
  }

  return redirect(`/premium?plan=${planType}`, { headers });
}

export default function Premium() {
  const {
    payment,
    userCredits,
    membershipActive,
    membershipTier,
    selectedPlan: initialPlan,
    cancelled,
  } = useLoaderData<typeof loader>();

  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();

  const [selectedPlan, setSelectedPlan] =
    useState<PlanType>(initialPlan);

  const [showPurchase, setShowPurchase] = useState(false);

  const [transactionReference, setTransactionReference] =
    useState("");

  // Cancellation confirmation state
  const [showCancelConfirmation, setShowCancelConfirmation] =
    useState(false);

  const submitting = navigation.state === "submitting";

  const currentPlan = PLANS[selectedPlan];

  const remainingCredits =
    userCredits?.premium_credits_remaining ?? 0;

  const expiryDate = userCredits?.premium_expires_at
    ? new Date(userCredits.premium_expires_at).toLocaleDateString(
        "en-IN",
        {
          day: "numeric",
          month: "long",
          year: "numeric",
        }
      )
    : null;

  const tierLabel =
    membershipTier === "pro"
      ? "Pro"
      : membershipTier === "premium"
        ? "Premium"
        : "Free";

  const upiPaymentLink = useMemo(() => {
    const params = new URLSearchParams({
      pa: "faisal394@ptyes",
      pn: "HammerCV",
      am: currentPlan.price.toFixed(2),
      cu: "INR",
      tn: `HammerCV ${currentPlan.name} Membership`,
    });

    return `upi://pay?${params.toString()}`;
  }, [currentPlan]);

  const selectPlan = (plan: PlanType) => {
    setSelectedPlan(plan);
    setShowPurchase(false);
    setTransactionReference("");
  };

  return (
    <main className="w-full overflow-hidden bg-[#f8f9ff] text-slate-900 dark:bg-[#080b18] dark:text-white">

      {/* Hero */}
      <section className="relative w-full overflow-hidden px-4 pb-12 pt-14 sm:px-6 sm:pb-16 sm:pt-20 lg:px-10 lg:pt-24">

        <div className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-violet-500/15 blur-[110px]" />

        <div className="pointer-events-none absolute -right-32 top-10 h-80 w-80 rounded-full bg-pink-500/15 blur-[110px]" />

        <div className="relative mx-auto w-full">

          {/* Back to Home */}
          <div className="mb-8 flex w-full justify-end">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-400 hover:text-violet-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-violet-400 dark:hover:text-violet-300"
            >
              <span>←</span>
              Back to Home
            </Link>
          </div>

          <div className="mx-auto max-w-4xl text-center">

            <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-violet-700 shadow-sm dark:border-violet-400/20 dark:bg-white/5 dark:text-violet-300">
              <span className="h-2 w-2 rounded-full bg-violet-500" />
              HammerCV Membership
            </span>

            <h1 className="mt-6 text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Choose your path to{" "}
              <span className="bg-linear-to-r from-violet-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent">
                career success.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
              Unlock powerful AI tools to improve your resume, create
              professional cover letters, and move forward with confidence.
            </p>

          </div>
        </div>
      </section>

      {/* Membership Dashboard */}
      <section className="w-full px-4 pb-12 sm:px-6 lg:px-10">

        <div className="grid w-full gap-5 lg:grid-cols-3">

          <div className="relative overflow-hidden rounded-3xl border border-violet-200 bg-white p-6 shadow-lg shadow-violet-500/5 dark:border-white/10 dark:bg-[#11182b] sm:p-8 lg:col-span-2">

            <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />

            <div className="relative flex flex-wrap items-center justify-between gap-4">

              <div>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                  Your available credits
                </p>

                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-5xl font-black tracking-tight text-slate-900 dark:text-white sm:text-6xl">
                    {remainingCredits}
                  </span>

                  <span className="text-sm text-slate-500 dark:text-slate-400">
                    credits
                  </span>
                </div>
              </div>

              <span
                className={`rounded-full px-4 py-2 text-xs font-bold ${
                  membershipActive
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400"
                }`}
              >
                {membershipActive
                  ? `${tierLabel.toUpperCase()} ACTIVE`
                  : "NO ACTIVE MEMBERSHIP"}
              </span>

            </div>

            <div className="relative mt-7 grid gap-5 border-t border-slate-200 pt-6 dark:border-white/10 sm:grid-cols-2">

              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Membership plan
                </p>

                <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                  {tierLabel}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Expiry date
                </p>

                <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                  {membershipActive && expiryDate
                    ? expiryDate
                    : "No active membership"}
                </p>
              </div>

            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl bg-linear-to-br from-violet-600 via-fuchsia-600 to-pink-500 p-6 text-white shadow-xl shadow-violet-500/20 sm:p-8">

            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-2xl">
                ✦
              </div>

              <h2 className="mt-5 text-2xl font-black">
                Ready to level up?
              </h2>

              <p className="mt-2 text-sm leading-6 text-white/85">
                Choose a membership and unlock more possibilities with
                HammerCV.
              </p>
            </div>

            <p className="mt-7 text-xs font-semibold uppercase tracking-wider text-white/75">
              Premium starts at ₹49
            </p>

          </div>
        </div>

        {/* Cancellation success message */}
        {cancelled && (
          <div
            role="status"
            className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-500/20 dark:bg-emerald-500/10"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-lg font-black text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                ✓
              </span>

              <div>
                <h3 className="font-bold text-emerald-800 dark:text-emerald-300">
                  Membership cancelled successfully
                </h3>

                <p className="mt-1 text-sm leading-6 text-emerald-700 dark:text-emerald-200/80">
                  Your membership has been cancelled. Your account is
                  now on the Free plan.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Cancel Membership */}
        {membershipActive && (
          <div className="mt-6 rounded-3xl border border-red-200 bg-white p-6 shadow-lg shadow-red-500/5 dark:border-red-500/20 dark:bg-[#11182b] sm:p-8">

            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-red-500">
                  Membership settings
                </p>

                <h3 className="mt-2 text-xl font-black text-slate-900 dark:text-white">
                  Cancel your {tierLabel} membership
                </h3>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
                  You can cancel your membership whenever you want.
                  However, cancellation immediately removes your membership
                  benefits and all remaining Premium credits.
                </p>
              </div>

              {!showCancelConfirmation && (
                <button
                  type="button"
                  onClick={() => setShowCancelConfirmation(true)}
                  className="shrink-0 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
                >
                  Cancel Membership
                </button>
              )}

            </div>

            {/* Cancellation confirmation */}
            {showCancelConfirmation && (
              <div className="mt-7 rounded-2xl border border-red-300 bg-red-50 p-5 dark:border-red-500/30 dark:bg-red-500/10 sm:p-6">

                <div className="flex items-start gap-3">

                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-xl text-red-600 dark:bg-red-500/15 dark:text-red-400">
                    !
                  </span>

                  <div>
                    <h4 className="text-lg font-black text-red-800 dark:text-red-300">
                      Are you sure you want to cancel?
                    </h4>

                    <p className="mt-2 text-sm leading-6 text-red-800/80 dark:text-red-200/80">
                      This action is permanent and will immediately
                      downgrade your account to the Free plan.
                    </p>
                  </div>

                </div>

                <ul className="mt-5 space-y-3 text-sm leading-6 text-red-800 dark:text-red-200">

                  <li className="flex gap-2">
                    <span className="font-black">✕</span>
                    <span>
                      Your remaining {remainingCredits} Premium credits
                      will be permanently removed.
                    </span>
                  </li>

                  <li className="flex gap-2">
                    <span className="font-black">✕</span>
                    <span>
                      Your {tierLabel} membership benefits will end immediately.
                    </span>
                  </li>

                  <li className="flex gap-2">
                    <span className="font-black">✕</span>
                    <span>
                      Your account will return to the Free plan with
                      zero Premium credits.
                    </span>
                  </li>

                  <li className="flex gap-2">
                    <span className="font-black">✕</span>
                    <span>
                      Your previous payment and unused credits will
                      not be refunded or restored.
                    </span>
                  </li>

                </ul>

                <div className="mt-5 rounded-xl border border-red-300/70 bg-white/70 p-4 dark:border-red-500/20 dark:bg-black/10">

                  <p className="text-sm font-black text-red-700 dark:text-red-300">
                    Important: All payments are non-refundable.
                  </p>

                  <p className="mt-1 text-xs leading-5 text-red-700/80 dark:text-red-200/80">
                    Once you confirm cancellation, it cannot be undone.
                    You will need to purchase a membership again to
                    receive Premium credits and membership benefits.
                  </p>

                </div>

                {/* Cancellation error */}
                {actionData?.error && (
                  <p
                    role="alert"
                    className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300"
                  >
                    {actionData.error}
                  </p>
                )}

                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                  <button
                    type="button"
                    onClick={() => setShowCancelConfirmation(false)}
                    disabled={submitting}
                    className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                  >
                    Keep My Membership
                  </button>

                  <Form method="post">
                    <input
                      type="hidden"
                      name="intent"
                      value="cancel_membership"
                    />

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                      {submitting
                        ? "Cancelling Membership..."
                        : "Yes, Cancel My Membership"}
                    </button>
                  </Form>

                </div>

              </div>
            )}

          </div>
        )}

      </section>

      {/* Plan Selection */}
      <section className="w-full px-4 py-12 sm:px-6 sm:py-16 lg:px-10 lg:py-20">

        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-400">
              Membership plans
            </p>

            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Find the right plan for you
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
            Premium and Pro both include AI resume tools and cover letter generation.
Each cover letter uses 1 credit.
            </p>
          </div>

          <span className="w-fit rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
            One-time payment · 30-day validity
          </span>

        </div>

        <div className="grid w-full gap-6 lg:grid-cols-2">

          {/* Premium Card */}
          <article
            className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border bg-white p-6 shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-2xl dark:bg-[#11182b] sm:p-8 lg:p-10 ${
              selectedPlan === "premium"
                ? "border-violet-500 shadow-violet-500/10 ring-2 ring-violet-500/20 dark:border-violet-400"
                : "border-slate-200 dark:border-white/10"
            }`}
          >

            <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl transition group-hover:bg-violet-500/20" />

            <div className="relative flex flex-wrap items-center justify-between gap-3">

              <div>
                <span className="text-sm font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
                  Essential
                </span>

                <h3 className="mt-2 text-3xl font-black">
                  Premium
                </h3>
              </div>

              {selectedPlan === "premium" && (
                <span className="rounded-full bg-violet-100 px-3 py-2 text-xs font-bold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                  SELECTED
                </span>
              )}

            </div>

            <p className="relative mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
              {PLANS.premium.description}
            </p>

            <div className="relative mt-7 flex items-end gap-2">
              <span className="text-5xl font-black tracking-tight">
                ₹49
              </span>

              <span className="mb-2 text-sm text-slate-500 dark:text-slate-400">
                / 30 days
              </span>
            </div>

            <div className="relative mt-7 rounded-2xl bg-linear-to-r from-violet-50 to-fuchsia-50 p-5 dark:from-violet-500/10 dark:to-fuchsia-500/10">
              <p className="text-3xl font-black text-violet-700 dark:text-violet-300">
                23 Credits
              </p>

              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Granted after payment approval
              </p>
            </div>

            <div className="relative mt-8">

              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Everything included
              </h4>

              <ul className="mt-5 space-y-4">
                {PREMIUM_FEATURES.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-3 text-sm leading-6 text-slate-700 dark:text-slate-300"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-xs font-black text-emerald-600 dark:text-emerald-400">
                      ✓
                    </span>

                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

            </div>

            <button
              type="button"
              onClick={() => selectPlan("premium")}
              disabled={!!payment}
              className={`relative mt-9 w-full rounded-2xl px-6 py-4 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                selectedPlan === "premium"
                  ? "bg-linear-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-500/20"
                  : "border border-slate-200 bg-slate-50 text-slate-800 hover:border-violet-400 hover:bg-violet-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-violet-500/10"
              }`}
            >
              {selectedPlan === "premium"
                ? "Premium Selected"
                : "Choose Premium"}
            </button>

          </article>

          {/* Pro Card */}
          <article
            className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border bg-white p-6 shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-2xl dark:bg-[#11182b] sm:p-8 lg:p-10 ${
              selectedPlan === "pro"
                ? "border-fuchsia-500 shadow-fuchsia-500/10 ring-2 ring-fuchsia-500/20 dark:border-fuchsia-400"
                : "border-slate-200 dark:border-white/10"
            }`}
          >

            <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-pink-500/10 blur-3xl transition group-hover:bg-pink-500/20" />

            <div className="relative flex flex-wrap items-center justify-between gap-3">

              <div>
                <span className="text-sm font-bold uppercase tracking-widest text-fuchsia-600 dark:text-fuchsia-400">
                  Advanced
                </span>

                <h3 className="mt-2 text-3xl font-black">
                  Pro
                </h3>
              </div>

              <span className="rounded-full bg-linear-to-r from-violet-600 to-pink-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-fuchsia-500/20">
                BEST VALUE
              </span>

            </div>

            <p className="relative mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
              {PLANS.pro.description}
            </p>

            <div className="relative mt-7 flex items-end gap-2">
              <span className="text-5xl font-black tracking-tight">
                ₹99
              </span>

              <span className="mb-2 text-sm text-slate-500 dark:text-slate-400">
                / 30 days
              </span>
            </div>

            <div className="relative mt-7 rounded-2xl bg-linear-to-r from-fuchsia-50 to-pink-50 p-5 dark:from-fuchsia-500/10 dark:to-pink-500/10">
              <p className="text-3xl font-black text-fuchsia-700 dark:text-fuchsia-300">
                +50 Credits
              </p>

              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Added to your existing credit balance
              </p>
            </div>

            <div className="relative mt-8">

              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Everything included
              </h4>

              <ul className="mt-5 space-y-4">
                {PRO_FEATURES.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-3 text-sm leading-6 text-slate-700 dark:text-slate-300"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-xs font-black text-emerald-600 dark:text-emerald-400">
                      ✓
                    </span>

                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

            </div>

            <button
              type="button"
              onClick={() => selectPlan("pro")}
              disabled={!!payment}
              className={`relative mt-9 w-full rounded-2xl px-6 py-4 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                selectedPlan === "pro"
                  ? "bg-linear-to-r from-violet-600 via-fuchsia-600 to-pink-500 text-white shadow-lg shadow-fuchsia-500/20"
                  : "border border-slate-200 bg-slate-50 text-slate-800 hover:border-fuchsia-400 hover:bg-fuchsia-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-fuchsia-500/10"
              }`}
            >
              {selectedPlan === "pro"
                ? "Pro Selected"
                : "Choose Pro"}
            </button>

          </article>

        </div>

        {/* Upgrade Information */}
        <div className="mt-7 rounded-3xl border border-violet-200 bg-linear-to-r from-violet-50 via-fuchsia-50 to-pink-50 p-5 dark:border-violet-400/15 dark:from-violet-500/10 dark:via-fuchsia-500/10 dark:to-pink-500/10 sm:p-7">

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-violet-600 to-pink-500 text-xl text-white">
              ✦
            </div>

            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">
                Upgrade from Premium to Pro without losing credits
              </h3>

              <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
                Your unused Premium credits carry forward. Pro adds
                another 50 credits after approval. For example, 10
                existing credits become 60 credits.
              </p>
            </div>

          </div>
        </div>

      </section>

      {/* Selected Plan and Payment */}
      <section className="w-full px-4 py-12 sm:px-6 sm:py-16 lg:px-10 lg:py-20">

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-violet-500/5 dark:border-white/10 dark:bg-[#11182b] sm:p-8 lg:p-10">

          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">

            {/* Summary */}
            <div>

              <p className="text-sm font-bold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-400">
                Your selection
              </p>

              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                {currentPlan.name} Membership
              </h2>

              <p className="mt-3 max-w-lg text-sm leading-6 text-slate-600 dark:text-slate-400">
                You have selected the {currentPlan.name} membership.
                Review your order before proceeding to payment.
              </p>

              <div className="mt-7 flex items-end gap-2">
                <span className="text-5xl font-black tracking-tight">
                  ₹{currentPlan.price}
                </span>

                <span className="mb-2 text-sm text-slate-500 dark:text-slate-400">
                  one-time payment
                </span>
              </div>

              <div className="mt-7 grid grid-cols-2 gap-4">

                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
                  <p className="text-2xl font-black text-violet-600 dark:text-violet-400">
                    {currentPlan.credits}
                  </p>

                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {selectedPlan === "pro"
                      ? "Additional credits"
                      : "Credits granted"}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
                  <p className="text-2xl font-black">
                    {currentPlan.validity} days
                  </p>

                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Membership validity
                  </p>
                </div>

              </div>

              {!payment && (
                <button
                  type="button"
                  onClick={() => setShowPurchase(!showPurchase)}
                  className="mt-8 w-full rounded-2xl bg-linear-to-r from-violet-600 via-fuchsia-600 to-pink-500 px-6 py-4 text-sm font-bold text-white shadow-xl shadow-violet-500/20 transition hover:-translate-y-0.5 hover:shadow-2xl sm:w-auto"
                >
                  {showPurchase
                    ? "Hide Payment Details"
                    : `Continue to Payment · ₹${currentPlan.price}`}
                </button>
              )}

            </div>

            {/* Quick Payment Info */}
            <div className="rounded-3xl bg-linear-to-br from-violet-600 via-fuchsia-600 to-pink-500 p-6 text-white shadow-xl shadow-violet-500/20 sm:p-8">

              <p className="text-sm font-bold uppercase tracking-widest text-white/75">
                Order summary
              </p>

              <div className="mt-6 flex items-center justify-between border-b border-white/20 pb-4">
                <span className="text-sm text-white/80">
                  Selected plan
                </span>

                <span className="font-bold">
                  {currentPlan.name}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between border-b border-white/20 pb-4">
                <span className="text-sm text-white/80">
                  Credits
                </span>

                <span className="font-bold">
                  {selectedPlan === "pro" ? "+50" : "23"}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between border-b border-white/20 pb-4">
                <span className="text-sm text-white/80">
                  Validity
                </span>

                <span className="font-bold">
                  30 days
                </span>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <span className="text-sm font-semibold">
                  Total payable
                </span>

                <span className="text-3xl font-black">
                  ₹{currentPlan.price}
                </span>
              </div>

            </div>

          </div>

          {/* Payment Form and Dynamic QR */}
          {showPurchase && !payment && (
            <div className="mt-10 border-t border-slate-200 pt-10 dark:border-white/10">

              <div className="mb-8 text-center">

                <p className="text-sm font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
                  Secure UPI payment
                </p>

                <h3 className="mt-3 text-2xl font-black sm:text-3xl">
                  Complete your payment
                </h3>

                <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-400">
                  Scan the QR code using a UPI app. The payment amount
                  is already included in this QR code.
                </p>

              </div>

              <div className="grid gap-8 lg:grid-cols-2">

                {/* Dynamic QR */}
                <div className="flex flex-col items-center rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-white/3 sm:p-8">

                  <div className="w-full text-center">

                    <span className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                      Scan and pay
                    </span>

                    <p className="mt-2 text-4xl font-black text-slate-900 dark:text-white">
                      ₹{currentPlan.price}
                    </p>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {currentPlan.name} Membership
                    </p>

                  </div>

                  <div className="mt-6 rounded-3xl bg-white p-5 shadow-lg sm:p-6">
                    <QRCodeSVG
                      value={upiPaymentLink}
                      size={320}
                      level="H"
                      includeMargin
                      bgColor="#ffffff"
                      fgColor="#111827"
                      className="h-auto w-full max-w-[320px]"
                    />
                  </div>

                  <p className="mt-5 text-center text-xs leading-5 text-slate-500 dark:text-slate-400">
                    UPI QR with pre-filled amount. Verify the amount
                    and recipient in your UPI app before paying.
                  </p>

                  <a
                    href={upiPaymentLink}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-violet-600 to-fuchsia-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5 hover:shadow-xl sm:max-w-sm"
                  >
                    <span>↗</span>
                    Pay ₹{currentPlan.price} with UPI
                  </a>

                </div>

                {/* UPI Instructions */}
                <div className="flex flex-col justify-center">

                  <h4 className="text-xl font-black">
                    Payment details
                  </h4>

                  <div className="mt-5 rounded-2xl bg-slate-50 p-5 dark:bg-white/5">

                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      UPI ID
                    </p>

                    <p className="mt-2 break-all text-lg font-bold text-violet-600 dark:text-violet-400">
                      faisal394@ptyes
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-white/10">
                      <span className="text-sm text-slate-500 dark:text-slate-400">
                        Amount
                      </span>

                      <span className="text-xl font-black">
                        ₹{currentPlan.price}
                      </span>
                    </div>

                  </div>

                  <div className="mt-6">

                    <h4 className="font-bold">
                      How to pay
                    </h4>

                    <ol className="mt-4 space-y-4">

                      {[
                        "Open Google Pay, PhonePe, Paytm or another UPI app.",
                        "Scan the QR code or tap Pay with UPI on your mobile.",
                        "Check that the amount is ₹" + currentPlan.price + ".",
                        "Verify the recipient and complete the payment.",
                        "Copy your UPI transaction reference.",
                        "Submit the reference using the form below.",
                      ].map((step, index) => (
                        <li
                          key={step}
                          className="flex items-start gap-3 text-sm leading-6 text-slate-600 dark:text-slate-400"
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-black text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                            {index + 1}
                          </span>

                          <span className="pt-0.5">{step}</span>
                        </li>
                      ))}

                    </ol>

                  </div>

                  <div className="mt-6 rounded-2xl border border-amber-300/50 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/10">

                    <p className="text-sm font-bold text-amber-800 dark:text-amber-300">
                      Manual payment verification
                    </p>

                    <p className="mt-1 text-xs leading-5 text-amber-700 dark:text-amber-200/80">
                      Your membership activates only after the admin
                      checks your payment and approves your request.
                    </p>

                  </div>

                </div>

              </div>

              {/* Transaction Reference Form */}
              <div className="mx-auto mt-10 max-w-3xl rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-white/3 sm:p-8">

                <h4 className="text-xl font-black">
                  Submit payment reference
                </h4>

                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  After completing your payment, enter the transaction
                  reference from your UPI payment history.
                </p>

                <Form method="post" className="mt-6 space-y-5">

                  <input
                    type="hidden"
                    name="planType"
                    value={selectedPlan}
                  />

                  <div>

                    <label
                      htmlFor="transactionReference"
                      className="mb-2 block text-sm font-bold"
                    >
                      UPI Transaction Reference
                    </label>

                    <input
                      id="transactionReference"
                      name="transactionReference"
                      type="text"
                      required
                      maxLength={200}
                      value={transactionReference}
                      onChange={(event) =>
                        setTransactionReference(event.target.value)
                      }
                      placeholder="Enter your UPI transaction reference"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:border-white/10 dark:bg-[#11182b] dark:text-white"
                    />

                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      Never enter your UPI PIN, password or OTP.
                    </p>

                  </div>

                  {actionData?.error && (
                    <p
                      role="alert"
                      className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500"
                    >
                      {actionData.error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || !transactionReference.trim()}
                    className="w-full rounded-2xl bg-linear-to-r from-violet-600 via-fuchsia-600 to-pink-500 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting
                      ? "Submitting payment request..."
                      : `Submit ${currentPlan.name} Payment · ₹${currentPlan.price}`}
                  </button>

                </Form>

              </div>

            </div>
          )}

          {/* Pending Payment */}
          {payment && (
            <div className="mt-10 rounded-3xl border border-amber-300/50 bg-amber-50 p-6 dark:border-amber-500/20 dark:bg-amber-500/10 sm:p-8">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <h3 className="text-xl font-black text-amber-800 dark:text-amber-300">
                  Payment verification pending
                </h3>

                <span className="rounded-full bg-amber-200/70 px-4 py-2 text-xs font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                  PENDING
                </span>

              </div>

              <p className="mt-3 text-sm leading-6 text-amber-800/80 dark:text-amber-200/80">
                Your payment request has been submitted. The admin will
                verify the payment before activating your membership.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                <div>
                  <p className="text-xs text-amber-700/70 dark:text-amber-200/70">
                    Selected plan
                  </p>

                  <p className="mt-1 font-bold text-amber-900 dark:text-amber-200">
                    {payment.plan_type === "pro" ? "Pro" : "Premium"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-amber-700/70 dark:text-amber-200/70">
                    Amount
                  </p>

                  <p className="mt-1 font-bold text-amber-900 dark:text-amber-200">
                    ₹{Number(payment.amount_paid).toLocaleString("en-IN")}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-amber-700/70 dark:text-amber-200/70">
                    Credits to be added
                  </p>

                  <p className="mt-1 font-bold text-amber-900 dark:text-amber-200">
                    {payment.premium_credits}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-amber-700/70 dark:text-amber-200/70">
                    Validity
                  </p>

                  <p className="mt-1 font-bold text-amber-900 dark:text-amber-200">
                    {payment.validity_days} days
                  </p>
                </div>

              </div>

              <div className="mt-5 border-t border-amber-300/50 pt-5 dark:border-amber-500/20">

                <p className="break-all text-sm text-amber-900 dark:text-amber-200">
                  <strong>Transaction reference:</strong>{" "}
                  {payment.transaction_reference}
                </p>

                <p className="mt-2 text-sm text-amber-800/70 dark:text-amber-200/70">
                  <strong>Submitted:</strong>{" "}
                  {new Date(payment.created_at).toLocaleString("en-IN")}
                </p>

              </div>

            </div>
          )}

        </div>

      </section>

      {/* Bottom Information */}
      <section className="w-full px-4 pb-16 sm:px-6 lg:px-10 lg:pb-24">

        <div className="rounded-3xl border border-slate-200 bg-white p-6 text-center dark:border-white/10 dark:bg-[#11182b] sm:p-8">

          <h3 className="text-lg font-black">
            Your career journey starts here.
          </h3>

          <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            All membership payments are manually verified. Your credits
            and membership are activated after admin approval. Never share
            your UPI PIN or OTP.
          </p>

        </div>

      </section>

    </main>
  );
}
