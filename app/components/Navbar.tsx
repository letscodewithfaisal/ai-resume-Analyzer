
import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { User } from "@supabase/supabase-js";
import { supabase } from "~/lib/supabase";

const navLinks = [
{ label: "Resume Analyze", href: "/upload" },
  { label: "Improve Resume", href: "/improve-resume" },
  { label: "Find Jobs", href: "/#jobs" },
  { label: "Build Resume", href: "/#make-resume" },
  { label: "Cover Letter", href: "/#cover" },
];

const Navbar = () => {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    const savedTheme =
      document.documentElement.dataset.theme === "dark"
        ? "dark"
        : "light";

    setTheme(savedTheme);

    let mounted = true;

    const loadSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) {
        console.error("Session check failed:", error.message);
        return;
      }

      setUser(data.session?.user ?? null);
    };

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      setUser(session?.user ?? null);
      setAccountOpen(false);
      setAuthError("");
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";

    document.documentElement.dataset.theme = newTheme;
    localStorage.setItem("hammercv-theme", newTheme);
    setTheme(newTheme);
  };

  const closeMenu = () => {
    setMenuOpen(false);
    setAccountOpen(false);
  };

  const handleSignOut = async () => {
    try {
      setLoggingOut(true);
      setAuthError("");

      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      setUser(null);
      setAccountOpen(false);
      setMenuOpen(false);
    } catch (error) {
      console.error("Sign out failed:", error);

      setAuthError(
        error instanceof Error
          ? error.message
          : "Unable to sign out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  };

  const displayEmail = user?.email || "Email unavailable";

  return (
    <nav className="navbar">
      {/* Brand */}
      <Link
        to="/"
        className="flex shrink-0 items-center"
        onClick={closeMenu}
      >
        <span className="text-2xl font-bold text-gradient">
          HammerCV
        </span>
      </Link>

      {/* Desktop Navigation */}
      <div className="hidden items-center gap-6 lg:flex xl:gap-7">
        {navLinks.map((item) => (
          <Link
            key={item.label}
            to={item.href}
            onClick={closeMenu}
            className="group relative whitespace-nowrap text-sm font-medium text-(--muted) transition-all duration-200 hover:-translate-y-0.5 hover:text-(--primary)"
          >
            {item.label}
            <span className="absolute -bottom-2 left-0 h-0.5 w-0 rounded-full bg-(--primary) transition-all duration-200 group-hover:w-full" />
          </Link>
        ))}
      </div>

      {/* Desktop Actions */}
      <div className="hidden shrink-0 items-center gap-3 lg:flex">
        <button
          type="button"
          onClick={toggleTheme}
          className="theme-toggle"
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
        >
          <span aria-hidden="true">
            {theme === "dark" ? "☀" : "☾"}
          </span>
        </button>

        {/* Premium Button */}
        <Link
          to="/premium"
          onClick={closeMenu}
          className="rounded-xl border border-purple-400/30 bg-purple-500/10 px-4 py-2.5 text-sm font-semibold text-(--primary) transition-all duration-300 hover:-translate-y-0.5 hover:bg-purple-500/20 hover:shadow-md hover:shadow-purple-500/20"
        >
          ✨ Premium
        </Link>

        {/* Account Button */}
        {user ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => setAccountOpen((previous) => !previous)}
              className="group flex items-center gap-2 rounded-xl border border-purple-400/30 bg-linear-to-r from-purple-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-purple-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:border-purple-300 hover:from-purple-500 hover:to-indigo-500 hover:shadow-lg hover:shadow-purple-500/40 active:translate-y-0 active:scale-[0.97]"
              aria-expanded={accountOpen}
              aria-haspopup="true"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-xs">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </span>

              My Account

              <span
                className={`inline-block transition-transform duration-300 ${
                  accountOpen ? "rotate-180" : "rotate-0"
                }`}
              >
                ▾
              </span>
            </button>

            {/* Account Dropdown */}
            {accountOpen && (
              <div className="account-dropdown-enter absolute right-0 top-full z-200 mt-3 w-72 rounded-2xl border border-(--border) bg-(--surface) p-2 shadow-xl shadow-black/10">
                <div className="border-b border-(--border) px-3 py-3">
                  <p className="mb-1 text-xs text-(--muted)">
                    Signed in as
                  </p>

                  <p
                    className="break-all text-sm font-semibold text-(--text)"
                    title={displayEmail}
                  >
                    {displayEmail}
                  </p>
                </div>

                <Link
                  to="/premium"
                  onClick={closeMenu}
                  className="block rounded-xl px-3 py-3 text-sm font-medium text-(--text) transition-colors hover:bg-(--surface-soft)"
                >
                  👑 Premium Dashboard
                </Link>

                <Link
                  to="/upload"
                  onClick={closeMenu}
                  className="block rounded-xl px-3 py-3 text-sm font-medium text-(--text) transition-colors hover:bg-(--surface-soft)"
                >
                  📄 Upload Resume
                </Link>

                <Link
                  to="/help"
                  onClick={closeMenu}
                  className="block rounded-xl px-3 py-3 text-sm font-medium text-(--text) transition-colors hover:bg-(--surface-soft)"
                >
                  🆘 Help & Contact
                </Link>

                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={loggingOut}
                  className="w-full rounded-xl px-3 py-3 text-left text-sm font-semibold text-red-500 transition-colors hover:bg-red-500/10 disabled:opacity-50"
                >
                  {loggingOut ? "Signing out..." : "↪ Sign out"}
                </button>

                {authError && (
                  <p className="px-3 py-2 text-xs text-red-500">
                    {authError}
                  </p>
                )}
              </div>
            )}
          </div>
        ) : (
          <Link to="/auth" className="auth-button">
            Sign in
          </Link>
        )}
      </div>

      {/* Mobile Actions */}
      <div className="flex items-center gap-2 lg:hidden">
        <button
          type="button"
          onClick={toggleTheme}
          className="theme-toggle"
          aria-label={
            theme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
        >
          <span aria-hidden="true">
            {theme === "dark" ? "☀" : "☾"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setMenuOpen((previous) => !previous)}
          className="theme-toggle"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          <span aria-hidden="true">
            {menuOpen ? "✕" : "☰"}
          </span>
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="absolute left-0 right-0 top-full z-50 border-b border-(--border) bg-(--surface) p-5 shadow-xl lg:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                to={item.href}
                onClick={closeMenu}
                className="rounded-xl px-4 py-3 text-sm font-medium text-(--text) transition-colors hover:bg-(--surface-soft) hover:text-(--primary)"
              >
                {item.label}
              </Link>
            ))}

            <div className="my-2 border-t border-(--border)" />

            {/* Premium - Mobile */}
            <Link
              to="/premium"
              onClick={closeMenu}
              className="rounded-xl px-4 py-3 text-sm font-semibold text-(--primary) transition-colors hover:bg-purple-500/10"
            >
              ✨ Premium
            </Link>

            {user ? (
              <>
                <div className="mx-2 rounded-xl border border-purple-400/20 bg-purple-500/5 px-4 py-3">
                  <p className="mb-1 text-xs text-(--muted)">
                    Signed in as
                  </p>

                  <p
                    className="break-all text-sm font-semibold text-(--text)"
                    title={displayEmail}
                  >
                    {displayEmail}
                  </p>
                </div>

                <Link
                  to="/premium"
                  onClick={closeMenu}
                  className="rounded-xl px-4 py-3 text-sm font-medium text-(--text) hover:bg-(--surface-soft)"
                >
                  👑 Premium Dashboard
                </Link>

                <Link
                  to="/upload"
                  onClick={closeMenu}
                  className="rounded-xl px-4 py-3 text-sm font-medium text-(--text) hover:bg-(--surface-soft)"
                >
                  📄 Upload Resume
                </Link>

                <Link
                  to="/help"
                  onClick={closeMenu}
                  className="rounded-xl px-4 py-3 text-sm font-medium text-(--text) hover:bg-(--surface-soft)"
                >
                  🆘 Help & Contact
                </Link>

                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={loggingOut}
                  className="mt-2 w-full rounded-xl px-4 py-3 text-left text-sm font-semibold text-red-500 hover:bg-red-500/10 disabled:opacity-50"
                >
                  {loggingOut ? "Signing out..." : "↪ Sign out"}
                </button>

                {authError && (
                  <p className="px-4 py-2 text-xs text-red-500">
                    {authError}
                  </p>
                )}
              </>
            ) : (
              <>
                <Link
                  to="/upload"
                  onClick={closeMenu}
                  className="primary-button w-full text-center"
                >
                  Upload Resume
                </Link>

                <Link
                  to="/auth"
                  onClick={closeMenu}
                  className="auth-button mt-2 w-full text-center"
                >
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
