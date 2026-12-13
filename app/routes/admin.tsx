
import { useState } from "react";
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
    console.error("Admin overview fetch failed:", overviewError.message);

    throw new Response("Unable to load dashboard metrics.", {
      status: 500,
      headers,
    });
  }

  if (paymentError) {
    console.error("Payment requests fetch failed:", paymentError.message);

    throw new Response("Unable to load payment requests.", {
      status: 500,
      headers,
    });
  }

  return data(
    {
      overview,
      payments: paymentData as unknown as PaymentRequest[],
    },
    { headers }
  );
}

export async function action({ request }: Route.ActionArgs) {
  const { supabase, headers } = await requireAdmin(request);

  const formData = await request.formData();

  const intent = formData.get("intent");
  const paymentRequestId = formData.get("paymentRequestId");

  if (
    (intent !== "approve" && intent !== "reject") ||
    typeof paymentRequestId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      paymentRequestId
    )
  ) {
    throw new Response("Invalid payment action.", {
      status: 400,
      headers,
    });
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
    console.error("Payment action failed:", result.error.message);

    throw new Response(
      "Unable to process this payment request. It may already have been processed.",
      {
        status: 400,
        headers,
      }
    );
  }

  return data(
    {
      success: true,
      message:
        intent === "approve"
          ? "Payment approved successfully."
          : "Payment rejected successfully.",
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

  const isProcessing = navigation.state !== "idle";

  const metrics = [
    {
      label: "Total Users",
      value: overview.total_users,
      description: "Registered accounts",
    },
    {
      label: "Resumes Analyzed",
      value: overview.total_resumes_analyzed,
      description: "Total resume records",
    },
    {
      label: "Total Credits Consumed",
      value: overview.total_credits_consumed,
      description: "Free + Premium credits",
    },
    {
      label: "Free Credits Consumed",
      value: overview.free_credits_consumed,
      description: "Credits used from free balance",
    },
    {
      label: "Premium Credits Consumed",
      value: overview.premium_credits_consumed,
      description: "Credits used from Premium balance",
    },
    {
      label: "Active Premium Users",
      value: overview.active_premium_users,
      description: "Users with active Premium access",
    },
    {
      label: "Pending Payments",
      value: overview.pending_payments,
      description: "Awaiting admin review",
    },
  ];

  const filteredPayments =
    paymentFilter === "all"
      ? payments
      : payments.filter(
          (payment) => payment.status === paymentFilter
        );

  const statusStyles: Record<PaymentStatus, string> = {
    pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    approved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    rejected: "bg-red-500/10 text-red-400 border-red-500/20",
  };

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-7xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-purple-400">
          HammerCV Administration
        </p>

        <h1 className="mt-3 text-3xl font-bold">
          Admin Dashboard
        </h1>

        <p className="mt-3 text-slate-400">
          Monitor platform activity and manage HammerCV.
        </p>

        {/* Platform Overview */}
        <section className="mt-10">
          <h2 className="mb-5 text-xl font-semibold">
            Platform Overview
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl border border-slate-800 bg-slate-900 p-6"
              >
                <p className="text-sm font-medium text-slate-400">
                  {metric.label}
                </p>

                <p className="mt-3 text-3xl font-bold text-white">
                  {Number(metric.value ?? 0).toLocaleString("en-IN")}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  {metric.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <p className="mt-8 text-xs text-slate-500">
          Last updated:{" "}
          {new Date(overview.generated_at).toLocaleString("en-IN")}
        </p>

        {/* Payment Management */}
        <section className="mt-14">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">
                Premium Payment Management
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Review and manage UPI payment requests.
              </p>
            </div>

            <button
              type="button"
              onClick={() => revalidator.revalidate()}
              disabled={revalidator.state !== "idle"}
              className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:border-purple-500 disabled:opacity-50"
            >
              {revalidator.state !== "idle"
                ? "Refreshing..."
                : "Refresh Payments"}
            </button>
          </div>

          {actionData?.success && (
            <div
              className="mt-5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400"
              role="status"
            >
              {actionData.message}
            </div>
          )}

          {/* Filters */}
          <div className="mt-6 flex flex-wrap gap-2">
            {(["all", "pending", "approved", "rejected"] as const).map(
              (filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setPaymentFilter(filter)}
                  className={`rounded-lg border px-4 py-2 text-sm font-medium capitalize transition ${
                    paymentFilter === filter
                      ? "border-purple-500 bg-purple-600 text-white"
                      : "border-slate-700 bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  {filter}
                </button>
              )
            )}
          </div>

          {/* Payment Requests */}
          <div className="mt-6 space-y-4">
            {filteredPayments.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center">
                <p className="font-medium text-slate-300">
                  No payment requests found.
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Payment requests matching this filter will appear here.
                </p>
              </div>
            ) : (
              filteredPayments.map((payment) => (
                <div
                  key={payment.id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-lg font-semibold">
                        ₹{Number(payment.amount_paid).toLocaleString("en-IN")}
                      </p>

                      <p className="mt-1 text-sm text-slate-400">
                        {payment.premium_credits} Premium credits ·{" "}
                        {payment.validity_days} days
                      </p>
                    </div>

                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                        statusStyles[payment.status]
                      }`}
                    >
                      {payment.status}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-slate-500">
                        UPI Transaction Reference
                      </p>
                      <p className="mt-1 break-all font-medium text-slate-200">
                        {payment.transaction_reference}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-500">
                        User ID
                      </p>
                      <p className="mt-1 break-all font-medium text-slate-200">
                        {payment.user_id}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-500">
                        Submitted At
                      </p>
                      <p className="mt-1 text-slate-200">
                        {new Date(payment.created_at).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-500">
                        Payment Request ID
                      </p>
                      <p className="mt-1 break-all text-slate-400">
                        {payment.id}
                      </p>
                    </div>
                  </div>

                  {payment.status === "pending" && (
                    <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-800 pt-5">
                      <Form method="post">
                        <input
                          type="hidden"
                          name="intent"
                          value="approve"
                        />

                        <input
                          type="hidden"
                          name="paymentRequestId"
                          value={payment.id}
                        />

                        <button
                          type="submit"
                          disabled={isProcessing}
                          className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isProcessing ? "Processing..." : "Approve Payment"}
                        </button>
                      </Form>

                      <Form
                        method="post"
                        onSubmit={(event) => {
                          if (
                            !window.confirm(
                              "Are you sure you want to reject this payment request?"
                            )
                          ) {
                            event.preventDefault();
                          }
                        }}
                      >
                        <input
                          type="hidden"
                          name="intent"
                          value="reject"
                        />

                        <input
                          type="hidden"
                          name="paymentRequestId"
                          value={payment.id}
                        />

                        <button
                          type="submit"
                          disabled={isProcessing}
                          className="rounded-lg border border-red-500/40 px-5 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isProcessing ? "Processing..." : "Reject Payment"}
                        </button>
                      </Form>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
