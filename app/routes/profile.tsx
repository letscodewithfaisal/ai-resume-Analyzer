
import { useEffect, useState, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { Link } from "react-router";
import Navbar from "~/components/Navbar";
import { supabase } from "~/lib/supabase";

type CreditsData = {
  membership_tier?: string | null;
  premium_status?: string | null;
  premium_expires_at?: string | null;
  premium_credits_remaining?: number | null;
  analysis_credits_remaining?: number | null;
  resume_creation_credits_remaining?: number | null;
};

export const meta = () => [
  { title: "My Profile | HammerCV" },
  {
    name: "description",
    content: "Manage your HammerCV profile, membership and account settings.",
  },
];

export default function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [credits, setCredits] = useState<CreditsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [name, setName] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadProfile = async () => {
      setLoading(true);
      setError("");

      const {
        data: { user: currentUser },
        error: userError,
      } = await supabase.auth.getUser();

      if (!mounted) return;

      if (userError || !currentUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      setUser(currentUser);

      setName(
        currentUser.user_metadata?.full_name ||
          currentUser.user_metadata?.name ||
          ""
      );

      const { data: creditData, error: creditError } = await supabase
        .from("user_credits")
        .select("*")
        .eq("user_id", currentUser.id)
        .maybeSingle();

      if (!mounted) return;

      if (creditError) {
        console.error("Profile membership fetch error:", creditError);
      }

      setCredits(creditData as CreditsData | null);
      setLoading(false);
    };

    loadProfile();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      setUser(session?.user ?? null);

      if (!session?.user) {
        setCredits(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "User";

  const initial = displayName.charAt(0).toUpperCase();

  const expiryDate = credits?.premium_expires_at
    ? new Date(credits.premium_expires_at)
    : null;

  const subscriptionActive =
    credits?.premium_status === "active" &&
    !!expiryDate &&
    expiryDate.getTime() > Date.now();

  const membershipTier = subscriptionActive
    ? credits?.membership_tier === "pro"
      ? "Pro"
      : "Premium"
    : "Free";

  const formatDate = (date?: string | null) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "Not available";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const handleSaveName = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Please enter your name.");
      return;
    }

    setSavingName(true);
    setError("");
    setSuccess("");

    const { data, error: updateError } = await supabase.auth.updateUser({
      data: {
        full_name: trimmedName,
      },
    });

    if (updateError) {
      setError(updateError.message);
      setSavingName(false);
      return;
    }

    if (data.user) {
      setUser(data.user);
      setName(trimmedName);
    }

    setEditingName(false);
    setSuccess("Your profile name has been updated.");
    setSavingName(false);
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    setError("");

    const { error: signOutError } = await supabase.auth.signOut();

    if (signOutError) {
      setError(signOutError.message);
      setSigningOut(false);
      return;
    }

    window.location.href = "/";
  };

  const handleDeleteAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (deleteConfirmation !== "DELETE") {
      setError('Please type DELETE exactly to confirm account deletion.');
      return;
    }

    setDeletingAccount(true);
    setError("");
    setSuccess("");

    const { data, error: deleteError } = await supabase.functions.invoke(
      "delete-account",
      {
        body: { confirmation: "DELETE" },
      },
    );

    if (deleteError || data?.error) {
      setError(
        data?.error ||
          deleteError?.message ||
          "We could not delete your account. Please try again.",
      );
      setDeletingAccount(false);
      return;
    }

    // The server has already deleted the Auth user. Clear any remaining
    // local session state and return to the homepage.
    await supabase.auth.signOut();
    window.location.replace("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f9ff] dark:bg-[#080b18]">
        <Navbar />
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="flex items-center gap-3 text-violet-600 dark:text-violet-300">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-violet-300 border-t-violet-600" />
            <span className="font-semibold">Loading your profile...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#f8f9ff] dark:bg-[#080b18]">
        <Navbar />
        <div className="flex min-h-[60vh] items-center justify-center px-5">
          <div className="w-full max-w-lg rounded-3xl border border-violet-100 bg-white p-8 text-center shadow-xl dark:border-white/10 dark:bg-[#151326]">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-3xl dark:bg-violet-500/15">
              👤
            </div>

            <h1 className="mt-5 text-2xl font-extrabold text-gray-900 dark:text-white">
              Sign in to view your profile
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-500 dark:text-gray-400">
              Please sign in to manage your personal information and
              membership.
            </p>

            <Link
              to="/login"
              className="mt-7 inline-flex rounded-xl bg-linear-to-r from-violet-600 to-blue-600 px-7 py-3 font-bold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-1"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-hidden bg-[#f8f9ff] text-gray-900 dark:bg-[#080b18] dark:text-white">
      <Navbar />

      <main className="w-full px-5 pb-20 pt-8 sm:px-8 lg:px-12 xl:px-16">

        {/* Page heading */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-violet-600 dark:text-violet-400">
            <span>⌂</span>
            <span>My Account</span>
            <span className="text-gray-400">/</span>
            <span>My Profile</span>
          </div>

          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
            My Profile
            <span className="text-violet-600">.</span>
          </h1>

          <p className="mt-3 text-sm text-gray-500 dark:text-gray-400 sm:text-base">
            Manage your personal information, subscription and account settings.
          </p>
        </div>

        {/* Profile hero */}
        <section className="relative mb-8 overflow-hidden rounded-3xl bg-linear-to-br from-[#21113d] via-[#38206c] to-[#173c83] p-6 text-white shadow-xl shadow-violet-950/10 sm:p-9">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-purple-400/20 blur-[80px]" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-blue-400/20 blur-[80px]" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border border-white/20 bg-white/15 text-3xl font-black shadow-xl backdrop-blur-xl sm:h-24 sm:w-24 sm:text-4xl">
                {initial}
              </div>

              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-200">
                  Welcome back
                </p>

                <h2 className="mt-2 truncate text-2xl font-extrabold sm:text-3xl">
                  {displayName}
                </h2>

                <p className="mt-2 truncate text-sm text-violet-100">
                  {user.email}
                </p>

                <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-400/15 px-3 py-1.5 text-xs font-semibold text-emerald-200">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Account Active
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-xl sm:min-w-48">
              <p className="text-xs font-semibold uppercase tracking-wider text-violet-200">
                Current Membership
              </p>
              <p className="mt-2 text-2xl font-black">{membershipTier}</p>
              <Link
                to="/premium"
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-white transition hover:text-violet-200"
              >
                Manage Membership <span>→</span>
              </Link>
            </div>
          </div>
        </section>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
            {success}
          </div>
        )}

        <div className="grid grid-cols-1 gap-7 xl:grid-cols-12">

          {/* Left column */}
          <div className="space-y-7 xl:col-span-7">

            {/* Personal information */}
            <section className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#111426] sm:p-8">
              <div className="mb-7 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-400">
                    Personal information
                  </p>
                  <h2 className="mt-2 text-xl font-extrabold">
                    Profile Details
                  </h2>
                </div>

                {!editingName && (
                  <button
                    type="button"
                    onClick={() => {
                      setName(displayName);
                      setEditingName(true);
                      setError("");
                      setSuccess("");
                    }}
                    className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-sm font-bold text-violet-700 transition hover:bg-violet-100 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300 dark:hover:bg-violet-500/20"
                  >
                    ✎ Edit Name
                  </button>
                )}
              </div>

              {editingName ? (
                <form onSubmit={handleSaveName} className="space-y-4">
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold">
                      Full Name
                    </span>
                    <input
                      type="text"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Enter your full name"
                      maxLength={80}
                      className="w-full rounded-xl border border-violet-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:border-white/10 dark:bg-[#0b1020]"
                    />
                  </label>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      disabled={savingName}
                      className="rounded-xl bg-linear-to-r from-violet-600 to-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 disabled:opacity-60"
                    >
                      {savingName ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingName(false);
                        setName(displayName);
                        setError("");
                      }}
                      className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-5">
                  <div className="rounded-2xl bg-gray-50 p-4 dark:bg-white/[0.035]">
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      Full Name
                    </p>
                    <p className="mt-2 font-bold">{displayName}</p>
                  </div>

                  <div className="rounded-2xl bg-gray-50 p-4 dark:bg-white/[0.035]">
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      Email Address
                    </p>
                    <p className="mt-2 break-all font-bold">{user.email}</p>
                    <p className="mt-1 text-xs text-gray-500">
                      Your registered Supabase account email
                    </p>
                  </div>

                  <div className="rounded-2xl bg-gray-50 p-4 dark:bg-white/[0.035]">
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      Account Created
                    </p>
                    <p className="mt-2 font-bold">
                      {formatDate(user.created_at)}
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* Membership */}
            <section className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#111426] sm:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-400">
                    Subscription
                  </p>
                  <h2 className="mt-2 text-xl font-extrabold">
                    Membership Overview
                  </h2>
                </div>

                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                  {subscriptionActive ? "Active Plan" : "Free Plan"}
                </span>
              </div>

              <div className="rounded-2xl border border-violet-200 bg-linear-to-br from-violet-50 to-blue-50 p-6 dark:border-violet-500/20 dark:from-violet-500/10 dark:to-blue-500/10">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                      Your Current Plan
                    </p>
                    <h3 className="mt-2 text-3xl font-black text-gray-900 dark:text-white">
                      {membershipTier}
                    </h3>
                  </div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm dark:bg-white/10">
                    {membershipTier === "Pro" ? "♛" : membershipTier === "Premium" ? "✦" : "◇"}
                  </div>
                </div>

                <div className="mt-6 grid gap-4 border-t border-violet-200 pt-5 dark:border-white/10 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Membership Status
                    </p>
                    <p className="mt-1 font-bold">
                      {subscriptionActive ? "Active" : "Free"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Expiry Date
                    </p>
                    <p className="mt-1 font-bold">
                      {subscriptionActive
                        ? formatDate(credits?.premium_expires_at)
                        : "No active subscription"}
                    </p>
                  </div>
                </div>
              </div>

              <Link
                to="/premium"
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-500/15 transition hover:-translate-y-0.5 hover:shadow-violet-500/25"
              >
                {subscriptionActive ? "View Membership Options" : "Upgrade Membership"}
                <span>→</span>
              </Link>
            </section>
          </div>

          {/* Right column */}
          <div className="space-y-7 xl:col-span-5">

            {/* Credits */}
            <section className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#111426] sm:p-7">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-400">
                Usage overview
              </p>
              <h2 className="mt-2 text-xl font-extrabold">
                Your Credits
              </h2>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Your available credits across HammerCV tools.
              </p>

              <div className="mt-6 space-y-3">
                {[
                  {
                    label: "Resume Analysis",
                    value: credits?.analysis_credits_remaining ?? 0,
                    icon: "◈",
                  },
                  {
                    label: "Resume Creation",
                    value: credits?.resume_creation_credits_remaining ?? 0,
                    icon: "▤",
                  },
                  {
                    label: "Premium Credits",
                    value: credits?.premium_credits_remaining ?? 0,
                    icon: "✦",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-4 dark:border-white/5 dark:bg-white/[0.035]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-lg text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                        {item.icon}
                      </span>
                      <span className="text-sm font-semibold">{item.label}</span>
                    </div>

                    <span className="text-lg font-black text-violet-600 dark:text-violet-300">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Account settings */}
            <section className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#111426] sm:p-7">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-400">
                Account management
              </p>
              <h2 className="mt-2 text-xl font-extrabold">
                Account Settings
              </h2>

              <div className="mt-6 space-y-3">
                <Link
                  to="/help"
                  className="group flex items-center gap-4 rounded-2xl border border-gray-100 p-4 transition hover:border-violet-200 hover:bg-violet-50 dark:border-white/5 dark:hover:border-violet-500/20 dark:hover:bg-violet-500/5"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-xl text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                    ?
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold">Help & Contact</span>
                    <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">
                      Get assistance with your account
                    </span>
                  </span>
                  <span className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-violet-500">
                    →
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="group flex w-full items-center gap-4 rounded-2xl border border-gray-100 p-4 text-left transition hover:border-orange-200 hover:bg-orange-50 disabled:opacity-60 dark:border-white/5 dark:hover:border-orange-500/20 dark:hover:bg-orange-500/5"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-xl text-orange-700 dark:bg-orange-500/15 dark:text-orange-300">
                    ↪
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold">
                      {signingOut ? "Signing out..." : "Sign Out"}
                    </span>
                    <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">
                      Sign out of your HammerCV account
                    </span>
                  </span>
                  <span className="text-gray-400">→</span>
                </button>
              </div>
            </section>

            {/* Danger zone */}
            <section className="rounded-3xl border border-red-200 bg-white p-6 shadow-sm dark:border-red-500/20 dark:bg-[#111426] sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-100 text-xl text-red-600 dark:bg-red-500/10 dark:text-red-400">
                  !
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-red-500">
                    Danger zone
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold">
                    Delete Account
                  </h2>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-gray-500 dark:text-gray-400">
                Account deletion is permanent. It can affect your profile,
                resumes, subscription records and other associated data.
              </p>

              <button
                type="button"
                onClick={() => {
                  setDeleteConfirmation("");
                  setError("");
                  setShowDeleteModal(true);
                }}
                className="mt-5 w-full rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-bold text-red-600 transition hover:border-red-400 hover:bg-red-100 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/15"
              >
                Delete My Account
              </button>
            </section>
          </div>
        </div>
      </main>

      {/* Delete account confirmation modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-200 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            className="w-full max-w-lg rounded-3xl border border-red-100 bg-white p-7 shadow-2xl dark:border-red-500/20 dark:bg-[#151326]"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-2xl text-red-600 dark:bg-red-500/10 dark:text-red-400">
              !
            </div>

            <h2 id="delete-account-title" className="mt-5 text-2xl font-black">
              Permanently delete your account?
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-500 dark:text-gray-400">
              This action cannot be undone. Your profile, resumes and uploaded
              resume files, cover letters, resume improvement data, remaining
              credits and free Premium claim will be deleted.
            </p>

            <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
              <strong>Records we retain:</strong> payment and transaction
              history, including Premium payment records, will be kept for
              record-keeping. Administrator activity logs are also retained.
              Administrator accounts cannot be self-deleted.
            </div>

            <form onSubmit={handleDeleteAccount} className="mt-6 space-y-4">
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-gray-800 dark:text-gray-200">
                  Type <span className="font-black text-red-600">DELETE</span> to confirm
                </span>
                <input
                  type="text"
                  value={deleteConfirmation}
                  onChange={(event) => setDeleteConfirmation(event.target.value)}
                  placeholder="Type DELETE"
                  autoComplete="off"
                  disabled={deletingAccount}
                  className="w-full rounded-xl border border-red-200 bg-gray-50 px-4 py-3 text-sm font-semibold tracking-wider outline-none transition focus:border-red-500 focus:ring-4 focus:ring-red-500/10 disabled:opacity-60 dark:border-red-500/20 dark:bg-[#0b1020]"
                />
              </label>

              {error && (
                <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
                  {error}
                </p>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={deletingAccount || deleteConfirmation !== "DELETE"}
                  className="flex-1 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deletingAccount ? "Deleting account..." : "Permanently Delete Account"}
                </button>

                <button
                  type="button"
                  disabled={deletingAccount}
                  onClick={() => {
                    setShowDeleteModal(false);
                    setDeleteConfirmation("");
                    setError("");
                  }}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
