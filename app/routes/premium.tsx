
import { useState } from "react";
import {
  data,
  Form,
  redirect,
  useActionData,
  useLoaderData,
  useNavigation,
} from "react-router";
import type { Route } from "./+types/premium";
import { createSupabaseServerClient } from "~/lib/supabase.server";

export const meta = () => [
  { title: "My Premium | HammerCV" },
  {
    name: "description",
    content: "Manage your HammerCV Premium credits and membership.",
  },
];

type Pricing = {
  standard_price: number;
  offer_price: number | null;
  offer_starts_at: string | null;
  offer_ends_at: string | null;
  offer_active: boolean;
  premium_credits: number;
  validity_days: number;
};

type PaymentRequest = {
  id: string;
  status: string;
  amount_paid: number;
  created_at: string;
  transaction_reference: string;
};

type UserCredits = {
  premium_credits_remaining: number;
  premium_activated_at: string | null;
  premium_expires_at: string | null;
  premium_status: string | null;
};

export async function loader({ request }: Route.LoaderArgs) {
  const { supabase, headers } = createSupabaseServerClient(request);

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw redirect("/auth?next=/premium", { headers });
  }

  const [
    { data: pricing, error: pricingError },
    { data: payment, error: paymentError },
    { data: credits, error: creditsError },
  ] = await Promise.all([
    supabase
      .from("premium_pricing_settings")
      .select(
        "standard_price, offer_price, offer_starts_at, offer_ends_at, offer_active, premium_credits, validity_days"
      )
      .eq("id", 1)
      .single(),

    supabase
      .from("premium_payment_requests")
      .select("id, status, amount_paid, created_at, transaction_reference")
      .eq("user_id", user.id)
      .eq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),

    supabase
      .from("user_credits")
      .select(
        "premium_credits_remaining, premium_activated_at, premium_expires_at, premium_status"
      )
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  if (pricingError || !pricing) {
    console.error("Premium pricing fetch failed:", pricingError?.message);

    throw new Response("Unable to load Premium pricing.", {
      status: 500,
      headers,
    });
  }

  if (paymentError) {
    console.error("Payment status fetch failed:", paymentError.message);

    throw new Response("Unable to load payment status.", {
      status: 500,
      headers,
    });
  }

  if (creditsError) {
    console.error("Premium credits fetch failed:", creditsError.message);

    throw new Response("Unable to load your Premium credits.", {
      status: 500,
      headers,
    });
  }

  const settings = pricing as Pricing;
  const userCredits = (credits as UserCredits | null) ?? null;
  const now = Date.now();

  const offerIsActive =
    settings.offer_active &&
    settings.offer_price !== null &&
    (!settings.offer_starts_at ||
      now >= new Date(settings.offer_starts_at).getTime()) &&
    (!settings.offer_ends_at ||
      now < new Date(settings.offer_ends_at).getTime());

  const currentPrice = offerIsActive
    ? settings.offer_price!
    : settings.standard_price;

  const premiumActive =
    userCredits?.premium_status === "active" &&
    userCredits.premium_expires_at !== null &&
    new Date(userCredits.premium_expires_at).getTime() > now;

  return data(
    {
      pricing: settings,
      currentPrice,
      offerIsActive,
      payment: payment as PaymentRequest | null,
      userCredits,
      premiumActive,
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
  const transactionReference = formData.get("transactionReference");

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
  });

  if (error) {
    console.error("Premium payment submission failed:", error.message);

    const message = error.message.toLowerCase().includes("already submitted")
      ? "This transaction reference has already been submitted."
      : "Unable to submit your payment request. Please check the reference and try again.";

    return data({ error: message }, { status: 400, headers });
  }

  return redirect("/premium", { headers });
}

export default function Premium() {
  const {
    pricing,
    currentPrice,
    offerIsActive,
    payment,
    userCredits,
    premiumActive,
  } = useLoaderData<typeof loader>();

  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();

  const [showPurchase, setShowPurchase] = useState(false);
  const [transactionReference, setTransactionReference] = useState("");

  const submitting = navigation.state === "submitting";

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

  return (
    <main className="min-h-screen px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Dashboard Header */}
        <div className="mb-10">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-(--primary)">
            HammerCV
          </p>

          <h1 className="mt-3 text-3xl font-extrabold text-(--foreground) sm:text-4xl">
            My Premium Dashboard
          </h1>

          <p className="mt-3 text-sm leading-6 text-(--muted)">
            Manage your Premium credits, membership and purchases
            in one place.
          </p>
        </div>

        {/* Credit Balance */}
        <section className="rounded-3xl border border-(--primary)/40 bg-(--surface) p-6 shadow-xl sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-(--muted)">
                Available Premium Credits
              </p>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-5xl font-extrabold text-(--foreground)">
                  {remainingCredits}
                </span>

                <span className="text-sm text-(--muted)">
                  credits remaining
                </span>
              </div>
            </div>

            <span
              className={`rounded-full px-4 py-2 text-xs font-bold ${
                premiumActive
                  ? "bg-emerald-500/10 text-emerald-500"
                  : "bg-(--surface-soft) text-(--muted)"
              }`}
            >
              {premiumActive ? "PREMIUM ACTIVE" : "NO ACTIVE PREMIUM"}
            </span>
          </div>

          <div className="mt-7 grid gap-4 border-t border-(--border) pt-6 sm:grid-cols-2">
            <div>
              <p className="text-xs text-(--muted)">
                Membership status
              </p>

              <p className="mt-1 font-semibold text-(--foreground)">
                {premiumActive ? "Active" : "Inactive"}
              </p>
            </div>

            <div>
              <p className="text-xs text-(--muted)">
                Premium expiry
              </p>

              <p className="mt-1 font-semibold text-(--foreground)">
                {premiumActive && expiryDate
                  ? expiryDate
                  : "No active membership"}
              </p>
            </div>
          </div>

          <p className="mt-6 rounded-xl bg-(--surface-soft) p-4 text-sm leading-6 text-(--muted)">
            Your Premium credits can be used for AI resume
            improvements. Selected Sections improvement costs
            1 credit, while Full Resume improvement costs
            2 credits.
          </p>
        </section>

        {/* Purchase Plan */}
        <section className="mt-8 rounded-3xl border border-(--border) bg-(--surface) p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-(--primary)">
                Premium Membership
              </p>

              <h2 className="mt-2 text-2xl font-bold text-(--foreground)">
                Get more done with HammerCV
              </h2>

              <p className="mt-2 text-sm text-(--muted)">
                One purchase. More AI resume improvement credits.
              </p>
            </div>

            <span className="rounded-full bg-(--primary-soft) px-4 py-2 text-xs font-bold text-(--primary)">
              3 BONUS CREDITS INCLUDED
            </span>
          </div>

          <div className="mt-7 rounded-2xl bg-(--surface-soft) p-5 sm:p-6">
            <div className="flex flex-wrap items-end gap-2">
              <span className="text-4xl font-extrabold text-(--foreground)">
                ₹{Number(currentPrice).toLocaleString("en-IN")}
              </span>

              <span className="mb-1 text-sm text-(--muted)">
                one-time payment
              </span>
            </div>

            {offerIsActive && (
              <p className="mt-2 text-sm text-(--muted)">
                Standard price:{" "}
                <span className="line-through">
                  ₹{Number(pricing.standard_price).toLocaleString("en-IN")}
                </span>
              </p>
            )}

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <p className="text-2xl font-extrabold text-(--foreground)">
                  {pricing.premium_credits}
                </p>
                <p className="mt-1 text-xs text-(--muted)">
                  Total credits
                </p>
              </div>

              <div>
                <p className="text-2xl font-extrabold text-(--foreground)">
                  {pricing.validity_days}
                </p>
                <p className="mt-1 text-xs text-(--muted)">
                  Days validity
                </p>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <p className="text-2xl font-extrabold text-emerald-500">
                  +3
                </p>
                <p className="mt-1 text-xs text-(--muted)">
                  Bonus credits
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-(--border) pt-5 text-sm text-(--foreground)">
              <p>✓ 20 regular Premium credits</p>
              <p>✓ 3 additional bonus credits</p>
              <p>✓ AI resume improvement</p>
              <p>✓ Full Resume improvement</p>
              <p>✓ Selected Sections improvement</p>
              <p>✓ 30-day Premium validity</p>
            </div>

            {!payment && (
              <button
                type="button"
                onClick={() => setShowPurchase(!showPurchase)}
                className="primary-button mt-7 w-full justify-center"
              >
                {showPurchase ? "Hide Purchase Details" : "Buy Premium — ₹" + Number(currentPrice).toLocaleString("en-IN")}
              </button>
            )}

            {payment && (
              <div className="mt-7 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                <p className="font-bold text-amber-500">
                  Payment verification pending
                </p>
                <p className="mt-2 text-sm leading-6 text-(--muted)">
                  You already have a pending payment request.
                  Please wait for admin verification before
                  submitting another request.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Purchase and Payment Details */}
        {showPurchase && !payment && (
          <section className="mt-8 rounded-3xl border border-(--primary)/30 bg-(--surface) p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-(--foreground)">
              Complete your Premium purchase
            </h2>

            <p className="mt-2 text-sm leading-6 text-(--muted)">
              Pay using UPI and submit your transaction reference.
              Premium credits will be activated after admin verification.
            </p>

            <div className="mt-7 flex flex-col items-center rounded-2xl bg-white p-5">
              <img
                src="/paytm-qr.webp"
                alt="HammerCV UPI payment QR code"
                className="h-64 w-64 max-w-full object-contain"
              />

              <p className="mt-3 text-sm font-semibold text-slate-800">
                Scan to pay ₹{Number(currentPrice).toLocaleString("en-IN")}
              </p>
            </div>

            <div className="mt-5 rounded-2xl bg-(--surface-soft) p-5">
              <p className="text-sm font-bold text-(--foreground)">
                UPI ID
              </p>

              <p className="mt-2 break-all text-sm text-(--primary)">
                faisal394@ptyes
              </p>

              <ol className="mt-5 list-inside list-decimal space-y-2 text-sm leading-6 text-(--muted)">
                <li>Open your preferred UPI application.</li>
                <li>Scan the QR code or use the UPI ID.</li>
                <li>Verify the recipient and amount.</li>
                <li>Complete your payment.</li>
                <li>Copy the UPI transaction reference.</li>
                <li>Submit the reference below.</li>
              </ol>
            </div>

            <Form method="post" className="mt-7 space-y-4">
              <div>
                <label
                  htmlFor="transactionReference"
                  className="mb-2 block text-sm font-semibold text-(--foreground)"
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
                  className="w-full rounded-xl border border-(--border) bg-(--surface) px-4 py-3 text-sm text-(--foreground) outline-none transition focus:border-(--primary)"
                />

                <p className="mt-2 text-xs text-(--muted)">
                  Enter the transaction reference from your UPI
                  payment history. Never enter your UPI PIN or OTP.
                </p>
              </div>

              {actionData?.error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-500"
                >
                  {actionData.error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || !transactionReference.trim()}
                className="primary-button w-full justify-center disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? "Submitting payment request..."
                  : "Submit Payment Request"}
              </button>
            </Form>
          </section>
        )}

        {/* Pending Payment Details */}
        {payment && (
          <section className="mt-8 rounded-3xl border border-amber-500/30 bg-(--surface) p-6 sm:p-8">
            <h2 className="text-xl font-bold text-amber-500">
              Payment verification pending
            </h2>

            <p className="mt-3 text-sm leading-6 text-(--muted)">
              Your payment request has been submitted. Our admin
              will verify the transaction before activating Premium.
            </p>

            <div className="mt-5 space-y-3 text-sm">
              <p className="break-all text-(--foreground)">
                <strong>Transaction reference:</strong>{" "}
                {payment.transaction_reference}
              </p>

              <p className="text-(--muted)">
                <strong>Amount:</strong> ₹
                {Number(payment.amount_paid).toLocaleString("en-IN")}
              </p>

              <p className="text-(--muted)">
                <strong>Submitted:</strong>{" "}
                {new Date(payment.created_at).toLocaleString("en-IN")}
              </p>
            </div>
          </section>
        )}

        <p className="mt-8 text-center text-xs leading-6 text-(--muted)">
          Premium credits are activated only after payment verification
          and admin approval. Never share your UPI PIN or OTP.
        </p>
      </div>
    </main>
  );
}
