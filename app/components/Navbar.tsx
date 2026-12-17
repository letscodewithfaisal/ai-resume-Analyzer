
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import type { User } from "@supabase/supabase-js";
import { supabase } from "~/lib/supabase";

const navLinks = [
  { label: "Resume Analyze", href: "/upload" },
  { label: "Improve Resume", href: "/improve-resume" },
  { label: "Find Jobs", href: "/jobs" },
  { label: "Build Resume", href: "/make-resume" },
  { label: "Cover Letter", href: "/cover-letter" },
];

type MembershipTier = "free" | "premium" | "pro";

export default function Navbar() {
  const location = useLocation();

  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [authError, setAuthError] = useState("");
  const [membershipTier, setMembershipTier] =
    useState<MembershipTier>("free");

  // =========================================
  // THEME INITIALIZATION
  // =========================================

  useEffect(() => {
    const savedTheme = localStorage.getItem("hammercv-theme");

    const initialTheme =
      savedTheme === "dark" || savedTheme === "light"
        ? savedTheme
        : document.documentElement.dataset.theme === "dark"
          ? "dark"
          : "light";

    document.documentElement.dataset.theme = initialTheme;
    setTheme(initialTheme);
  }, []);

  // =========================================
  // SUPABASE AUTHENTICATION
  // =========================================

  useEffect(() => {
    let mounted = true;

    const getUserSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (mounted) {
        setUser(session?.user ?? null);
      }
    };

    getUserSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setUser(session?.user ?? null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // =========================================
  // FETCH ACTIVE MEMBERSHIP
  // =========================================

  useEffect(() => {
    let mounted = true;

    const fetchMembership = async () => {
      setMembershipTier("free");

      if (!user) return;

      const { data, error } = await supabase
        .from("user_credits")
        .select(
          "membership_tier, premium_status, premium_expires_at"
        )
        .eq("user_id", user.id)
        .maybeSingle();

      if (!mounted) return;

      if (error || !data) {
        setMembershipTier("free");
        return;
      }

      const isSubscriptionActive =
        data.premium_status === "active" &&
        !!data.premium_expires_at &&
        new Date(data.premium_expires_at).getTime() > Date.now();

      if (!isSubscriptionActive) {
        setMembershipTier("free");
        return;
      }

      if (data.membership_tier === "pro") {
        setMembershipTier("pro");
      } else if (data.membership_tier === "premium") {
        setMembershipTier("premium");
      } else {
        setMembershipTier("free");
      }
    };

    fetchMembership();

    return () => {
      mounted = false;
    };
  }, [user]);

  // =========================================
  // SUBSCRIPTION BUTTON LABEL
  // =========================================

  const subscriptionLabel =
    membershipTier === "pro"
      ? "♛ Pro"
      : membershipTier === "premium"
        ? "✦ Premium"
        : "Upgrade";

  // =========================================
  // THEME TOGGLE
  // =========================================

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";

    document.documentElement.dataset.theme = newTheme;
    localStorage.setItem("hammercv-theme", newTheme);

    setTheme(newTheme);
  };

  // =========================================
  // SIGN OUT
  // =========================================

  const handleSignOut = async () => {
    setLoggingOut(true);
    setAuthError("");

    const { error } = await supabase.auth.signOut();

    if (error) {
      setAuthError(error.message);
      setLoggingOut(false);
      return;
    }

    setUser(null);
    setMembershipTier("free");
    setAccountOpen(false);
    setMenuOpen(false);
    setLoggingOut(false);
  };

  // =========================================
  // USER DISPLAY
  // =========================================

  const userEmail = user?.email ?? "";

  const userName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    userEmail.split("@")[0] ||
    "My Account";

  const userInitial = userName.charAt(0).toUpperCase();

  const isActive = (href: string) => {
    if (href === "/") return location.pathname === "/";

    return (
      location.pathname === href ||
      location.pathname.startsWith(`${href}/`)
    );
  };

  // =========================================
  // CLOSE MENUS ON PAGE CHANGE
  // =========================================

  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
  }, [location.pathname]);

  return (
    <>
      <header className="sticky top-0 z-100 w-full px-3 pt-3 sm:px-5 lg:px-6">
        <div
          className="
            relative mx-auto w-full
            rounded-2xl
            border border-[#e8def5]
            bg-white/90
            shadow-[0_8px_30px_rgba(74,42,112,0.07)]
            backdrop-blur-2xl
            transition-colors duration-300
            dark:border-[#422650]
            dark:bg-[#1d1230]/95
          "
        >
          {/* =====================================
              DESKTOP NAVBAR
          ====================================== */}

          <div
            className="
              grid min-h-19 w-full
              grid-cols-[minmax(155px,1fr)_auto_minmax(250px,1fr)]
              items-center gap-3
              px-4 sm:px-5 xl:px-7
              max-[1179px]:hidden
            "
          >
            {/* LEFT: BRAND */}

            <Link
              to="/"
              className="
                group flex w-fit min-w-0 items-center gap-2.5
                justify-self-start
              "
            >
              <div
                className="
                  flex h-11 w-11 shrink-0 items-center justify-center
                  rounded-xl
                  bg-linear-to-br from-violet-600 via-purple-600 to-pink-500
                  text-xl font-black text-white
                  shadow-lg shadow-purple-500/20
                  transition duration-300
                  group-hover:-translate-y-0.5
                  group-hover:shadow-purple-500/40
                "
              >
                H
              </div>

              <div className="min-w-0">
                <div
                  className="
                    whitespace-nowrap text-[21px] font-extrabold
                    tracking-tight text-[#241638]
                    dark:text-white
                  "
                >
                  Hammer<span className="text-violet-600 dark:text-violet-400">CV</span>
                </div>

                <div className="whitespace-nowrap text-[9px] font-semibold uppercase tracking-[2px] text-[#776b88] dark:text-[#c0aecf]">
                  Build your future
                </div>
              </div>
            </Link>

            {/* CENTER: NAVIGATION LINKS */}

            <nav
              aria-label="Main navigation"
              className="flex min-w-0 items-center justify-center gap-1 xl:gap-2"
            >
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className={`
                    relative whitespace-nowrap rounded-xl
                    px-3 py-2.5
                    text-[13px] font-semibold
                    transition-all duration-200
                    xl:px-3.5
                    ${
                      isActive(item.href)
                        ? "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
                        : "text-[#665774] hover:bg-violet-50 hover:text-violet-700 dark:text-[#c0aecf] dark:hover:bg-violet-500/10 dark:hover:text-violet-300"
                    }
                  `}
                >
                  {item.label}

                  {isActive(item.href) && (
                    <motion.span
                      layoutId="navbar-active-indicator"
                      className="
                        absolute bottom-0 left-1/2 h-0.75 w-5
                        -translate-x-1/2 rounded-full
                        bg-violet-600 dark:bg-violet-400
                      "
                    />
                  )}
                </Link>
              ))}
            </nav>

            {/* RIGHT: ACTION BUTTONS */}

            <div className="flex shrink-0 items-center justify-self-end gap-2 xl:gap-2.5">
              {/* DARK MODE */}

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.94 }}
                onClick={toggleTheme}
                aria-label={
                  theme === "dark"
                    ? "Switch to light mode"
                    : "Switch to dark mode"
                }
                title={
                  theme === "dark"
                    ? "Switch to light mode"
                    : "Switch to dark mode"
                }
                className="
                  flex h-10 w-10 shrink-0 items-center justify-center
                  rounded-xl border border-[#e8def5]
                  bg-[#f5efff] text-lg
                  transition-colors
                  hover:bg-[#eee4ff]
                  dark:border-[#63345e]
                  dark:bg-[#321a48]
                  dark:hover:bg-[#48203e]
                "
              >
                {theme === "dark" ? "☀️" : "🌙"}
              </motion.button>

              {/* SUBSCRIPTION */}

              <Link
                to="/premium"
                className="
                  inline-flex h-10 shrink-0 items-center justify-center
                  gap-1.5 whitespace-nowrap rounded-xl
                  border border-amber-300/70
                  bg-linear-to-r from-amber-50 to-orange-50
                  px-3.5 text-[13px] font-bold text-amber-800
                  shadow-sm transition-all duration-200
                  hover:-translate-y-0.5 hover:shadow-md
                  dark:border-amber-500/30
                  dark:from-amber-500/10 dark:to-orange-500/10
                  dark:text-amber-300
                  xl:px-4
                "
              >
                {subscriptionLabel}
              </Link>

              {/* MY ACCOUNT */}

              <div className="relative shrink-0">
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setAccountOpen((previous) => !previous);
                    setAuthError("");
                  }}
                  aria-expanded={accountOpen}
                  className="
                    inline-flex h-10 items-center justify-center
                    gap-2 whitespace-nowrap rounded-xl
                    bg-linear-to-r from-violet-600 to-purple-600
                    px-3.5 text-[13px] font-bold text-white
                    shadow-md shadow-purple-500/20
                    transition-all duration-200
                    hover:shadow-purple-500/40
                    xl:px-4
                  "
                >
                  {user ? (
                    <>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-[11px] font-extrabold">
                        {userInitial}
                      </span>
                      My Account
                    </>
                  ) : (
                    <>
                      <span>♙</span>
                      My Account
                    </>
                  )}

                  <motion.span
                    animate={{ rotate: accountOpen ? 180 : 0 }}
                    className="text-[10px]"
                  >
                    ▼
                  </motion.span>
                </motion.button>

                {/* ACCOUNT DROPDOWN */}

                <AnimatePresence>
                  {accountOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.97 }}
                      transition={{ duration: 0.18 }}
                      className="
                        absolute right-0 top-full z-120 mt-3
                        w-72 overflow-hidden rounded-2xl
                        border border-[#e8def5]
                        bg-white p-3
                        shadow-[0_18px_55px_rgba(35,15,60,0.18)]
                        dark:border-[#422650]
                        dark:bg-[#21152f]
                      "
                    >
                      {user ? (
                        <>
                          <div className="rounded-xl bg-violet-50 p-4 dark:bg-violet-500/10">
                            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-violet-600 to-pink-500 text-lg font-bold text-white">
                              {userInitial}
                            </div>

                            <p className="truncate text-sm font-bold text-[#241638] dark:text-white">
                              {userName}
                            </p>

                            <p className="mt-1 truncate text-xs text-[#776b88] dark:text-[#c0aecf]">
                              {userEmail}
                            </p>
                          </div>

                          <div className="mt-3 space-y-1">
                            <Link
                              to="/account"
                              className="
                                block rounded-lg px-3 py-2.5
                                text-sm font-semibold text-[#51415f]
                                transition hover:bg-violet-50
                                dark:text-[#e8d5ff]
                                dark:hover:bg-violet-500/10
                              "
                            >
                              My Profile
                            </Link>

                            <Link
                              to="/premium"
                              className="
                                block rounded-lg px-3 py-2.5
                                text-sm font-semibold text-[#51415f]
                                transition hover:bg-violet-50
                                dark:text-[#e8d5ff]
                                dark:hover:bg-violet-500/10
                              "
                            >
                              Premium Membership
                            </Link>

                            <Link
                              to="/help"
                              className="
                                block rounded-lg px-3 py-2.5
                                text-sm font-semibold text-[#51415f]
                                transition hover:bg-violet-50
                                dark:text-[#e8d5ff]
                                dark:hover:bg-violet-500/10
                              "
                            >
                              Help & Contact
                            </Link>

                            <button
                              type="button"
                              disabled={loggingOut}
                              onClick={handleSignOut}
                              className="
                                w-full rounded-lg px-3 py-2.5
                                text-left text-sm font-semibold
                                text-red-600 transition
                                hover:bg-red-50
                                disabled:opacity-50
                                dark:text-red-400
                                dark:hover:bg-red-500/10
                              "
                            >
                              {loggingOut ? "Signing out..." : "Sign Out"}
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="p-3">
                            <p className="text-base font-bold text-[#241638] dark:text-white">
                              Welcome to HammerCV
                            </p>

                            <p className="mt-1 text-xs leading-5 text-[#776b88] dark:text-[#c0aecf]">
                              Sign in to manage your resumes and career tools.
                            </p>
                          </div>

                          <div className="mt-2 grid grid-cols-2 gap-2">
                            <Link
                              to="/login"
                              className="
                                flex items-center justify-center
                                rounded-xl border border-violet-200
                                px-3 py-2.5 text-sm font-bold
                                text-violet-700 transition
                                hover:bg-violet-50
                                dark:border-violet-500/30
                                dark:text-violet-300
                                dark:hover:bg-violet-500/10
                              "
                            >
                              Sign In
                            </Link>

                            <Link
                              to="/signup"
                              className="
                                flex items-center justify-center
                                rounded-xl bg-linear-to-r
                                from-violet-600 to-purple-600
                                px-3 py-2.5 text-sm font-bold
                                text-white transition hover:opacity-90
                              "
                            >
                              Sign Up
                            </Link>
                          </div>
                        </>
                      )}

                      {authError && (
                        <p className="mt-3 rounded-lg bg-red-50 p-2 text-xs text-red-600 dark:bg-red-500/10 dark:text-red-400">
                          {authError}
                        </p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* =====================================
              TABLET AND MOBILE NAVBAR
          ====================================== */}

          <div className="flex min-h-17 w-full items-center justify-between gap-3 px-4 sm:px-5 min-[1180px]:hidden">
            {/* MOBILE BRAND */}

            <Link
              to="/"
              className="flex min-w-0 items-center gap-2.5"
            >
              <div
                className="
                  flex h-10 w-10 shrink-0 items-center justify-center
                  rounded-xl
                  bg-linear-to-br from-violet-600 via-purple-600 to-pink-500
                  text-lg font-black text-white shadow-md
                "
              >
                H
              </div>

              <span className="whitespace-nowrap text-xl font-extrabold tracking-tight text-[#241638] dark:text-white">
                Hammer<span className="text-violet-600 dark:text-violet-400">CV</span>
              </span>
            </Link>

            {/* MOBILE ACTIONS */}

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle dark mode"
                className="
                  flex h-10 w-10 items-center justify-center
                  rounded-xl border border-[#e8def5]
                  bg-[#f5efff] text-lg
                  dark:border-[#63345e]
                  dark:bg-[#321a48]
                "
              >
                {theme === "dark" ? "☀️" : "🌙"}
              </button>

              <button
                type="button"
                onClick={() => setMenuOpen((previous) => !previous)}
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                className="
                  flex h-10 w-10 items-center justify-center
                  rounded-xl bg-linear-to-r
                  from-violet-600 to-purple-600
                  text-xl font-bold text-white shadow-md
                "
              >
                {menuOpen ? "✕" : "☰"}
              </button>
            </div>
          </div>

          {/* =====================================
              MOBILE MENU
          ====================================== */}

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22 }}
                className="
                  overflow-hidden border-t border-[#e8def5]
                  dark:border-[#422650]
                  min-[1180px]:hidden
                "
              >
                <div className="space-y-2 p-4 sm:p-5">
                  <nav
                    aria-label="Mobile navigation"
                    className="flex flex-col gap-1.5"
                  >
                    {navLinks.map((item) => (
                      <Link
                        key={item.href}
                        to={item.href}
                        className={`
                          rounded-xl px-4 py-3
                          text-sm font-semibold transition
                          ${
                            isActive(item.href)
                              ? "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
                              : "text-[#665774] hover:bg-violet-50 dark:text-[#c0aecf] dark:hover:bg-violet-500/10"
                          }
                        `}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </nav>

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <Link
                      to="/premium"
                      className="
                        flex items-center justify-center gap-2
                        rounded-xl border border-amber-300/70
                        bg-amber-50 px-3 py-3
                        text-sm font-bold text-amber-800
                        dark:border-amber-500/30
                        dark:bg-amber-500/10
                        dark:text-amber-300
                      "
                    >
                      {subscriptionLabel}
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen((previous) => !previous);
                        setAuthError("");
                      }}
                      aria-expanded={accountOpen}
                      className="
                        rounded-xl bg-linear-to-r
                        from-violet-600 to-purple-600
                        px-3 py-3 text-sm font-bold text-white
                      "
                    >
                      {user ? "My Account" : "Sign In / Account"}
                    </button>
                  </div>

                  {/* MOBILE ACCOUNT DETAILS */}

                  {accountOpen && (
                    <div className="rounded-xl border border-[#e8def5] bg-[#f5efff] p-4 dark:border-[#422650] dark:bg-[#28183b]">
                      {user ? (
                        <>
                          <p className="truncate text-sm font-bold text-[#241638] dark:text-white">
                            {userName}
                          </p>

                          <p className="mt-1 truncate text-xs text-[#776b88] dark:text-[#c0aecf]">
                            {userEmail}
                          </p>

                          <Link
                            to="/account"
                            className="mt-3 block text-sm font-semibold text-violet-700 dark:text-violet-300"
                          >
                            👤 My Profile
                          </Link>

                          <Link
                            to="/premium"
                            className="mt-3 block text-sm font-semibold text-violet-700 dark:text-violet-300"
                          >
                            {subscriptionLabel} Membership
                          </Link>

                          <Link
                            to="/help"
                            className="mt-3 block text-sm font-semibold text-violet-700 dark:text-violet-300"
                          >
                            🆘 Help & Contact
                          </Link>

                          <button
                            type="button"
                            disabled={loggingOut}
                            onClick={handleSignOut}
                            className="mt-3 text-sm font-semibold text-red-600 dark:text-red-400"
                          >
                            {loggingOut ? "Signing out..." : "Sign Out"}
                          </button>
                        </>
                      ) : (
                        <div className="flex gap-3">
                          <Link
                            to="/login"
                            className="text-sm font-bold text-violet-700 dark:text-violet-300"
                          >
                            Sign In
                          </Link>

                          <Link
                            to="/signup"
                            className="text-sm font-bold text-violet-700 dark:text-violet-300"
                          >
                            Sign Up
                          </Link>
                        </div>
                      )}

                      {authError && (
                        <p className="mt-3 text-xs text-red-600 dark:text-red-400">
                          {authError}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* BACK TO HOME ON OTHER PAGES */}

      {location.pathname !== "/" && (
        <div className="w-full px-4 pt-3 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="
              inline-flex items-center gap-2
              rounded-lg px-2 py-1.5
              text-sm font-semibold text-[#776b88]
              transition hover:text-violet-700
              dark:text-[#c0aecf]
              dark:hover:text-violet-300
            "
          >
            <span>←</span>
            Back to Home
          </Link>
        </div>
      )}
    </>
  );
}
