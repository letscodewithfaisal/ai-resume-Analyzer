
import { useMemo, useState } from "react";
import {
  data,
  Form,
  useActionData,
  useLoaderData,
  useNavigation,
  useRevalidator,
} from "react-router";
import type { Route } from "./+types/admin";
import { requireAdmin } from "~/lib/admin.server";

type PaymentStatus = "pending" | "approved" | "rejected";

type PaymentRequest = {
  id: string;
  user_id: string;
  transaction_reference: string;
  status: PaymentStatus;
  created_at: string;
  amount_paid: number;
  premium_credits: number;
  validity_days: number;
};

type AdminUser = {
  user_id: string;
  email: string;
  created_at: string;
  membership_tier: string;
  premium_status: string;
  premium_credits_remaining: number;
  premium_expires_at: string | null;
};

type ActionResult = {
  success: boolean;
  message: string;
  user: AdminUser | null;
  grantResult?: unknown;
};

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function formatNumber(value: unknown) {
  return Number(value ?? 0).toLocaleString("en-IN");
}

function formatDate(value: string | null | undefined) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getErrorMessage(error: {
  message?: string;
  details?: string;
  hint?: string;
  code?: string;
}) {
  return [
    error.message,
    error.details ? `Details: ${error.details}` : "",
    error.hint ? `Hint: ${error.hint}` : "",
    error.code ? `Code: ${error.code}` : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export async function loader({ request }: Route.LoaderArgs) {
  const { supabase, headers } = await requireAdmin(request);

  const [
    { data: overview, error: overviewError },
    { data: paymentData, error: paymentError },
  ] = await Promise.all([
    supabase.rpc("get_hammercv_admin_overview"),
    supabase.rpc("get_hammercv_admin_payment_requests"),
  ]);

  if (overviewError) {
    console.error("Admin overview fetch failed:", overviewError);

    throw new Response("Unable to load dashboard metrics.", {
      status: 500,
      headers,
    });
  }

  if (paymentError) {
    console.error("Payment requests fetch failed:", paymentError);

    throw new Response("Unable to load payment requests.", {
      status: 500,
      headers,
    });
  }

  return data(
    {
      overview,
      payments: (paymentData ?? []) as unknown as PaymentRequest[],
    },
    { headers }
  );
}

export async function action({ request }: Route.ActionArgs) {
  const { supabase, headers } = await requireAdmin(request);

  const formData = await request.formData();
  const intent = formData.get("intent");

  // ------------------------------------------
  // SEARCH USER
  // ------------------------------------------

  if (intent === "search_user") {
    const email = formData.get("email");

    if (
      typeof email !== "string" ||
      !email.trim() ||
      !email.includes("@")
    ) {
      return data<ActionResult>(
        {
          success: false,
          message: "Please enter a valid email address.",
          user: null,
        },
        { headers }
      );
    }

    const { data: users, error } = await supabase.rpc(
      "admin_search_user_by_email",
      {
        p_email: email.trim(),
      }
    );

    if (error) {
      console.error("Admin user search failed:", error);

      return data<ActionResult>(
        {
          success: false,
          message: `User search failed: ${getErrorMessage(error)}`,
          user: null,
        },
        { headers }
      );
    }

    const user = (users?.[0] ?? null) as AdminUser | null;

    if (!user) {
      return data<ActionResult>(
        {
          success: false,
          message: "No registered HammerCV account was found with this email.",
          user: null,
        },
        { headers }
      );
    }

    return data<ActionResult>(
      {
        success: true,
        message: "User account found successfully.",
        user,
      },
      { headers }
    );
  }

  // ------------------------------------------
  // GRANT FREE MEMBERSHIP
  // ------------------------------------------

  if (intent === "grant_membership") {
    const userId = formData.get("userId");
    const email = formData.get("email");
    const planType = formData.get("planType");

    if (
      typeof userId !== "string" ||
      !uuidPattern.test(userId) ||
      typeof email !== "string" ||
      !email.trim() ||
      (planType !== "premium" && planType !== "pro")
    ) {
      return data<ActionResult>(
        {
          success: false,
          message: "Invalid membership request. Please search for the user again.",
          user: null,
        },
        { headers }
      );
    }

    const { data: grantResult, error: grantError } =
      await supabase.rpc("admin_grant_free_membership", {
        p_user_id: userId,
        p_plan_type: planType,
      });

    if (grantError) {
      console.error("Free membership grant failed:", {
        message: grantError.message,
        details: grantError.details,
        hint: grantError.hint,
        code: grantError.code,
      });

      const { data: refreshedUsers, error: refreshError } =
        await supabase.rpc("admin_search_user_by_email", {
          p_email: email.trim(),
        });

      if (refreshError) {
        console.error("User refresh after grant failure:", refreshError);
      }

      return data<ActionResult>(
        {
          success: false,
          message: `Membership grant failed: ${getErrorMessage(grantError)}`,
          user: (refreshedUsers?.[0] ?? null) as AdminUser | null,
        },
        { headers }
      );
    }

    const { data: refreshedUsers, error: refreshError } =
      await supabase.rpc("admin_search_user_by_email", {
        p_email: email.trim(),
      });

    if (refreshError) {
      console.error("User refresh after grant:", refreshError);
    }

    const refreshedUser = (refreshedUsers?.[0] ?? null) as AdminUser | null;

    return data<ActionResult>(
      {
        success: true,
        message:
          planType === "premium"
            ? "Free Premium membership granted successfully. 23 credits have been added."
            : "Free Pro membership granted successfully. 50 credits have been added.",
        user: refreshedUser,
        grantResult,
      },
      { headers }
    );
  }

  // ------------------------------------------
  // APPROVE / REJECT PAYMENT
  // ------------------------------------------

  const paymentRequestId = formData.get("paymentRequestId");

  if (
    (intent !== "approve" && intent !== "reject") ||
    typeof paymentRequestId !== "string" ||
    !uuidPattern.test(paymentRequestId)
  ) {
    return data<ActionResult>(
      {
        success: false,
        message: "Invalid payment action. Please refresh the dashboard.",
        user: null,
      },
      { headers }
    );
  }

  const result =
    intent === "approve"
      ? await supabase.rpc("approve_premium_payment", {
          p_payment_request_id: paymentRequestId,
        })
      : await supabase.rpc("reject_premium_payment", {
          p_payment_request_id: paymentRequestId,
        });

  if (result.error) {
    console.error("Payment action failed:", result.error);

    return data<ActionResult>(
      {
        success: false,
        message: `Payment action failed: ${getErrorMessage(result.error)}`,
        user: null,
      },
      { headers }
    );
  }

  return data<ActionResult>(
    {
      success: true,
      message:
        intent === "approve"
          ? "Payment approved successfully. Membership processing completed."
          : "Payment request rejected successfully.",
      user: null,
    },
    { headers }
  );
}

export default function Admin() {
  const { overview, payments } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const revalidator = useRevalidator();

  const [paymentFilter, setPaymentFilter] =
    useState<"all" | PaymentStatus>("all");

  const [searchEmail, setSearchEmail] = useState("");

  const isProcessing = navigation.state !== "idle";
  const isRefreshing = revalidator.state !== "idle";

  const metrics = [
    {
      label: "Total Users",
      value: overview.total_users,
      description: "Registered HammerCV accounts",
      icon: "01",
      color: "text-blue-300",
      accent: "border-blue-500/20",
    },
    {
      label: "Resumes Analyzed",
      value: overview.total_resumes_analyzed,
      description: "Total resume records",
      icon: "02",
      color: "text-cyan-300",
      accent: "border-cyan-500/20",
    },
    {
      label: "Total Credits Consumed",
      value: overview.total_credits_consumed,
      description: "Free and Premium usage",
      icon: "03",
      color: "text-purple-300",
      accent: "border-purple-500/20",
    },
    {
      label: "Free Credits Consumed",
      value: overview.free_credits_consumed,
      description: "Usage from free balances",
      icon: "04",
      color: "text-sky-300",
      accent: "border-sky-500/20",
    },
    {
      label: "Premium Credits Consumed",
      value: overview.premium_credits_consumed,
      description: "Usage from Premium balances",
      icon: "05",
      color: "text-fuchsia-300",
      accent: "border-fuchsia-500/20",
    },
    {
      label: "Active Premium Users",
      value: overview.active_premium_users,
      description: "Active membership accounts",
      icon: "06",
      color: "text-emerald-300",
      accent: "border-emerald-500/20",
    },
    {
      label: "Pending Payments",
      value: overview.pending_payments,
      description: "Waiting for admin review",
      icon: "07",
      color: "text-amber-300",
      accent: "border-amber-500/20",
    },
  ];

  const filteredPayments = useMemo(
    () =>
      paymentFilter === "all"
        ? payments
        : payments.filter((payment) => payment.status === paymentFilter),
    [payments, paymentFilter]
  );

  const paymentCounts = useMemo(
    () => ({
      all: payments.length,
      pending: payments.filter((item) => item.status === "pending").length,
      approved: payments.filter((item) => item.status === "approved").length,
      rejected: payments.filter((item) => item.status === "rejected").length,
    }),
    [payments]
  );

  const statusStyles: Record<PaymentStatus, string> = {
    pending: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    approved: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    rejected: "border-red-500/30 bg-red-500/10 text-red-300",
  };

  const currentUser = actionData?.user ?? null;

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#080811] text-white">
      {/* HEADER */}
      <header className="border-b border-white/[0.07] bg-[#0c0b18]">
        <div className="w-full px-4 py-7 sm:px-6 lg:px-10 xl:px-14">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-purple-400 shadow-[0_0_12px_rgba(192,132,252,0.8)]" />
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-purple-300">
                  HammerCV Administration
                </p>
              </div>

              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                Admin Dashboard
              </h1>

              <p className="mt-2 text-sm text-slate-400 sm:text-base">
                Manage users, memberships, payments and platform activity.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl border border-white/8 bg-white/3 px-4 py-3">
                <p className="text-xs text-slate-500">Dashboard status</p>
                <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Administrator access
                </p>
              </div>

              <button
                type="button"
                onClick={() => revalidator.revalidate()}
                disabled={isRefreshing || isProcessing}
                className="rounded-xl border border-purple-500/30 bg-purple-500/10 px-5 py-3 text-sm font-semibold text-purple-200 transition hover:border-purple-400/60 hover:bg-purple-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isRefreshing ? "Refreshing..." : "Refresh Dashboard"}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="w-full space-y-12 px-4 py-8 sm:px-6 lg:px-10 lg:py-10 xl:px-14">
        {/* GLOBAL ACTION MESSAGE */}
        {actionData && (
          <div
            role={actionData.success ? "status" : "alert"}
            className={`flex items-start gap-3 rounded-xl border p-4 ${
              actionData.success
                ? "border-emerald-500/25 bg-emerald-500/8 text-emerald-300"
                : "border-red-500/25 bg-red-500/8 text-red-300"
            }`}
          >
            <span className="mt-0.5 text-lg">
              {actionData.success ? "✓" : "!"}
            </span>
            <div className="min-w-0">
              <p className="font-semibold">
                {actionData.success ? "Operation successful" : "Operation failed"}
              </p>
              <p className="mt-1 wrap-break-words text-sm opacity-90">
                {actionData.message}
              </p>
            </div>
          </div>
        )}

        {/* PLATFORM OVERVIEW */}
        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-purple-400">
                Analytics
              </p>
              <h2 className="mt-2 text-2xl font-bold">Platform Overview</h2>
              <p className="mt-2 text-sm text-slate-400">
                A quick view of your platform's current activity.
              </p>
            </div>

            <p className="text-xs text-slate-500">
              Updated {formatDate(overview.generated_at)}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className={`rounded-2xl border ${metric.accent} bg-linear-to-br from-[#151426] to-[#0e0d19] p-5 transition hover:-translate-y-0.5 hover:bg-[#19172a]`}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium text-slate-400">
                    {metric.label}
                  </p>
                  <span className="text-xs font-bold text-slate-600">
                    {metric.icon}
                  </span>
                </div>

                <p className={`mt-5 text-3xl font-bold tracking-tight ${metric.color}`}>
                  {formatNumber(metric.value)}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  {metric.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* USER MANAGEMENT */}
        <section id="user-management">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-purple-400">
              User operations
            </p>
            <h2 className="mt-2 text-2xl font-bold">
              User & Membership Management
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Find registered accounts and manage complimentary memberships.
            </p>
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)]">
            {/* SEARCH */}
            <div className="rounded-2xl border border-white/8 bg-[#11101e] p-5 sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/15 text-lg text-purple-300">
                  <span>⌕</span>
                </div>
                <div>
                  <h3 className="font-semibold">Find a user</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Search using the registered email address.
                  </p>
                </div>
              </div>

              <Form
                method="post"
                className="mt-6"
                onSubmit={() => {
                  // The server handles validation and lookup.
                }}
              >
                <input type="hidden" name="intent" value="search_user" />

                <label
                  htmlFor="admin-user-email"
                  className="mb-2 block text-xs font-semibold text-slate-400"
                >
                  USER EMAIL ADDRESS
                </label>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    id="admin-user-email"
                    type="email"
                    name="email"
                    required
                    value={searchEmail}
                    onChange={(event) => setSearchEmail(event.target.value)}
                    placeholder="name@example.com"
                    className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#090914] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-purple-500/70 focus:ring-2 focus:ring-purple-500/10"
                  />

                  <button
                    type="submit"
                    disabled={isProcessing || !searchEmail.trim()}
                    className="rounded-xl bg-purple-600 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isProcessing ? "Please wait..." : "Search User"}
                  </button>
                </div>
              </Form>

              <div className="mt-5 rounded-xl border border-white/6 bg-white/2.5 p-4">
                <p className="text-xs font-semibold text-slate-300">
                  Membership grant rules
                </p>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-500">
                  <li>• Premium adds 23 credits and 30 days of membership.</li>
                  <li>• Pro adds 50 credits and 30 days of membership.</li>
                  <li>• Existing credit balances should be preserved.</li>
                  <li>• An active membership's expiry is extended by 30 days.</li>
                </ul>
              </div>
            </div>

            {/* PLAN REFERENCE */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
              <div className="rounded-2xl border border-purple-500/20 bg-linear-to-br from-purple-500/12 to-[#11101e] p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-purple-300">
                  Complimentary plan
                </p>
                <h3 className="mt-3 text-xl font-bold">Premium</h3>
                <p className="mt-2 text-3xl font-bold text-white">23 credits</p>
                <p className="mt-2 text-sm text-slate-400">
                  30 days of Premium membership.
                </p>
              </div>

              <div className="rounded-2xl border border-fuchsia-500/20 bg-linear-to-br from-fuchsia-500/12 to-[#11101e] p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-fuchsia-300">
                  Complimentary plan
                </p>
                <h3 className="mt-3 text-xl font-bold">Pro</h3>
                <p className="mt-2 text-3xl font-bold text-white">50 credits</p>
                <p className="mt-2 text-sm text-slate-400">
                  30 days of Pro membership with Premium access.
                </p>
              </div>
            </div>
          </div>

          {/* USER RESULT */}
          {currentUser && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-purple-500/25 bg-[#11101e]">
              <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] p-5 sm:flex-row sm:items-center sm:p-7">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-widest text-purple-300">
                    Registered account
                  </p>
                  <h3 className="mt-2 break-all text-lg font-bold text-white sm:text-xl">
                    {currentUser.email}
                  </h3>
                  <p className="mt-2 text-xs text-slate-500">
                    User ID: {currentUser.user_id}
                  </p>
                </div>

                <span className="w-fit rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-2 text-xs font-bold capitalize text-purple-200">
                  {currentUser.membership_tier || "free"} plan
                </span>
              </div>

              <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4 sm:p-7">
                <div className="rounded-xl bg-white/[0.035] p-4">
                  <p className="text-xs text-slate-500">Membership tier</p>
                  <p className="mt-2 text-lg font-bold capitalize">
                    {currentUser.membership_tier || "free"}
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.035] p-4">
                  <p className="text-xs text-slate-500">Membership status</p>
                  <p className="mt-2 text-lg font-bold capitalize">
                    {currentUser.premium_status || "inactive"}
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.035] p-4">
                  <p className="text-xs text-slate-500">Premium credits</p>
                  <p className="mt-2 text-lg font-bold">
                    {formatNumber(currentUser.premium_credits_remaining)}
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.035] p-4">
                  <p className="text-xs text-slate-500">Membership expiry</p>
                  <p className="mt-2 text-sm font-bold">
                    {currentUser.premium_expires_at
                      ? formatDate(currentUser.premium_expires_at)
                      : "No active expiry"}
                  </p>
                </div>
              </div>

              <div className="border-t border-white/[0.07] p-5 sm:p-7">
                <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                  <div>
                    <h4 className="font-bold">Grant complimentary membership</h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      This action adds credits to the existing balance. Review the
                      account before confirming.
                    </p>
                  </div>

                  <span className="w-fit rounded-lg border border-amber-500/20 bg-amber-500/[0.07] px-3 py-2 text-xs text-amber-300">
                    Admin action · Confirmation required
                  </span>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <Form
                    method="post"
                    onSubmit={(event) => {
                      const confirmed = window.confirm(
                        `Grant complimentary Premium membership to ${currentUser.email}? This adds 23 credits and extends an active membership by 30 days.`
                      );

                      if (!confirmed) event.preventDefault();
                    }}
                  >
                    <input
                      type="hidden"
                      name="intent"
                      value="grant_membership"
                    />
                    <input
                      type="hidden"
                      name="userId"
                      value={currentUser.user_id}
                    />
                    <input
                      type="hidden"
                      name="email"
                      value={currentUser.email}
                    />
                    <input
                      type="hidden"
                      name="planType"
                      value="premium"
                    />

                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="w-full rounded-xl bg-purple-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isProcessing ? "Processing..." : "Grant Premium · 23 Credits"}
                    </button>
                  </Form>

                  <Form
                    method="post"
                    onSubmit={(event) => {
                      const confirmed = window.confirm(
                        `Grant complimentary Pro membership to ${currentUser.email}? This adds 50 credits and extends an active membership by 30 days.`
                      );

                      if (!confirmed) event.preventDefault();
                    }}
                  >
                    <input
                      type="hidden"
                      name="intent"
                      value="grant_membership"
                    />
                    <input
                      type="hidden"
                      name="userId"
                      value={currentUser.user_id}
                    />
                    <input
                      type="hidden"
                      name="email"
                      value={currentUser.email}
                    />
                    <input
                      type="hidden"
                      name="planType"
                      value="pro"
                    />

                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="w-full rounded-xl border border-fuchsia-500/40 bg-fuchsia-500/10 px-5 py-3.5 text-sm font-bold text-fuchsia-200 transition hover:bg-fuchsia-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isProcessing ? "Processing..." : "Grant Pro · 50 Credits"}
                    </button>
                  </Form>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* PAYMENT MANAGEMENT */}
        <section id="payment-management">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-purple-400">
                Financial operations
              </p>
              <h2 className="mt-2 text-2xl font-bold">
                Premium Payment Management
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Review UPI payment submissions and manage their status.
              </p>
            </div>

            <button
              type="button"
              onClick={() => revalidator.revalidate()}
              disabled={isRefreshing || isProcessing}
              className="w-fit rounded-xl border border-white/10 bg-white/4 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-purple-500/50 hover:bg-purple-500/10 disabled:opacity-50"
            >
              {isRefreshing ? "Refreshing..." : "Refresh Payment Data"}
            </button>
          </div>

          {/* PAYMENT SUMMARY */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(
              [
                ["all", "All requests"],
                ["pending", "Pending"],
                ["approved", "Approved"],
                ["rejected", "Rejected"],
              ] as const
            ).map(([filter, label]) => (
              <button
                key={filter}
                type="button"
                onClick={() => setPaymentFilter(filter)}
                className={`rounded-xl border p-4 text-left transition ${
                  paymentFilter === filter
                    ? "border-purple-500/50 bg-purple-500/10"
                    : "border-white/[0.07] bg-[#11101e] hover:border-white/20"
                }`}
              >
                <p className="text-xs text-slate-500">{label}</p>
                <p
                  className={`mt-2 text-2xl font-bold ${
                    paymentFilter === filter
                      ? "text-purple-200"
                      : "text-white"
                  }`}
                >
                  {paymentCounts[filter]}
                </p>
              </button>
            ))}
          </div>

          {/* PAYMENT LIST */}
          <div className="mt-6 space-y-4">
            {filteredPayments.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.07] bg-[#11101e] px-5 py-14 text-center">
                <p className="text-lg font-semibold text-slate-200">
                  No payment requests found
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  There are no requests matching the selected filter.
                </p>
              </div>
            ) : (
              filteredPayments.map((payment) => (
                <article
                  key={payment.id}
                  className="rounded-2xl border border-white/8bg-[#11101e] p-5 transition hover:border-purple-500/25 sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                        Payment amount
                      </p>
                      <p className="mt-2 text-3xl font-bold text-white">
                        ₹{formatNumber(payment.amount_paid)}
                      </p>
                      <p className="mt-2 text-sm text-slate-400">
                        {formatNumber(payment.premium_credits)} Premium credits
                        <span className="mx-2 text-slate-600">·</span>
                        {payment.validity_days} days validity
                      </p>
                    </div>

                    <span
                      className={`w-fit rounded-full border px-4 py-2 text-xs font-bold capitalize ${
                        statusStyles[payment.status]
                      }`}
                    >
                      {payment.status}
                    </span>
                  </div>

                  <div className="mt-6 grid gap-5 border-t border-white/[0.07] pt-5 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">
                        UPI transaction reference
                      </p>
                      <p className="mt-2 break-all text-sm font-semibold text-slate-200">
                        {payment.transaction_reference}
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">User ID</p>
                      <p className="mt-2 break-all text-xs text-slate-300">
                        {payment.user_id}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Submitted at</p>
                      <p className="mt-2 text-sm text-slate-200">
                        {formatDate(payment.created_at)}
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">Payment request ID</p>
                      <p className="mt-2 break-all text-xs text-slate-400">
                        {payment.id}
                      </p>
                    </div>
                  </div>

                  {payment.status === "pending" && (
                    <div className="mt-6 flex flex-wrap gap-3 border-t border-white/[0.07] pt-5">
                      <Form
                        method="post"
                        onSubmit={(event) => {
                          if (
                            !window.confirm(
                              "Approve this payment request? Verify the UPI transaction before proceeding."
                            )
                          ) {
                            event.preventDefault();
                          }
                        }}
                      >
                        <input type="hidden" name="intent" value="approve" />
                        <input
                          type="hidden"
                          name="paymentRequestId"
                          value={payment.id}
                        />

                        <button
                          type="submit"
                          disabled={isProcessing}
                          className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-500 disabled:opacity-50"
                        >
                          {isProcessing ? "Processing..." : "Approve Payment"}
                        </button>
                      </Form>

                      <Form
                        method="post"
                        onSubmit={(event) => {
                          if (
                            !window.confirm(
                              "Reject this payment request? This action should only be used after reviewing the transaction."
                            )
                          ) {
                            event.preventDefault();
                          }
                        }}
                      >
                        <input type="hidden" name="intent" value="reject" />
                        <input
                          type="hidden"
                          name="paymentRequestId"
                          value={payment.id}
                        />

                        <button
                          type="submit"
                          disabled={isProcessing}
                          className="rounded-xl border border-red-500/30 bg-red-500/[0.07] px-5 py-3 text-sm font-bold text-red-300 transition hover:bg-red-500/15 disabled:opacity-50"
                        >
                          {isProcessing ? "Processing..." : "Reject Payment"}
                        </button>
                      </Form>
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="border-t border-white/[0.07] py-6">
          <div className="flex flex-col justify-between gap-2 text-xs text-slate-600 sm:flex-row">
            <p>HammerCV Administration</p>
            <p>Secure administrator workspace</p>
          </div>
        </footer>
      </div>
    </main>
  );
}
